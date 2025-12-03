package com.task.hwai.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.toml.TomlMapper;
import com.task.hwai.dto.ExtractionResult;
import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.data.message.ChatMessage;
import dev.langchain4j.data.message.SystemMessage;
import dev.langchain4j.data.message.UserMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.response.ChatResponse;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import org.springframework.stereotype.Service;

import java.nio.file.Path;
import java.util.*;

@Service
public class LangChainExtractionService {

    // GPT-4o-mini pricing (per 1M tokens) - OpenAI pricing
    private static final double GPT4O_MINI_INPUT_COST_PER_1M = 0.150; // $0.15 per 1M input tokens
    private static final double GPT4O_MINI_OUTPUT_COST_PER_1M = 0.600; // $0.60 per 1M output tokens

    private final ChatModel chatModel;
    private final OcrTool ocr;
    private final ObjectMapper om = new ObjectMapper();
    private final TomlMapper tomlMapper = new TomlMapper();
    private final Tracer tracer;

    public LangChainExtractionService(
            ChatModel chatModel,
            OcrTool ocr,
            Tracer tracer) {
        this.chatModel = chatModel;
        this.ocr = ocr;
        this.tracer = tracer;
    }

    public ExtractionResult extractFromImage(
            String fileId,
            String runId,
            Path imagePath) throws Exception {

        long t0 = System.currentTimeMillis();

        Span root = tracer.spanBuilder("langchain.extraction")
                .setAttribute("file.id", fileId)
                .setAttribute("run.id", runId)
                .startSpan();

        try {
            // Step 1: OCR Extraction - Python service creates its own trace
            // No need for a wrapper span here as it shows up empty in Langfuse
            List<OcrTool.PageResult> pages = ocr.extract(imagePath);

            Map<String, Object> payload = Map.of("pages", pages);

            // Step 2: LangChain LLM Call
            Span llmSpan = tracer.spanBuilder("llm.structuring").startSpan();
            String rawOutput;
            try {
                // Make llmSpan the current span and add attributes to it
                try (var scope = llmSpan.makeCurrent()) {
                    rawOutput = extractUsingLangChain(payload, fileId, runId, llmSpan, root);
                }
            } finally {
                llmSpan.end();
            }

            if (rawOutput == null || rawOutput.isBlank()) {
                return createFallbackResult(fileId, runId, t0, "LLM returned null or empty response");
            }

            // Step 3: Clean and Parse Response (TOML preferred)
            String cleanedOutput = cleanResponse(rawOutput);
            System.out.println("LANGCHAIN CLEANED OUTPUT --> " + cleanedOutput);

            // Step 4: Parse into ExtractionResult
            ExtractionResult result;
            try {
                // Try TOML first
                result = tomlMapper.readValue(cleanedOutput, ExtractionResult.class);
            } catch (Exception e) {
                System.out.println("⚠️ TOML parsing failed, trying JSON fallback...");
                try {
                    result = om.readValue(cleanedOutput, ExtractionResult.class);
                } catch (Exception ex) {
                    System.err.println("❌ INVALID FORMAT FROM LANGCHAIN LLM (Neither TOML nor JSON)");
                    ex.printStackTrace();
                    return createFallbackResult(fileId, runId, t0, "LLM returned invalid format");
                }
            }

            // Step 5: Enforce IDs
            result = new ExtractionResult(
                    fileId,
                    runId,
                    result.documentType() == null ? "generic_form" : result.documentType(),
                    result.pages(),
                    result.warnings(),
                    System.currentTimeMillis() - t0);

            System.out.println("✅ LangChain extraction successful for file: " + fileId);
            return result;

        } finally {
            root.end();
        }
    }

    private String extractUsingLangChain(
            Map<String, Object> ocrPayload,
            String fileId,
            String runId,
            Span llmSpan,
            Span rootSpan) throws Exception {

        String systemPrompt = buildSystemPrompt();
        String userPayload = om.writeValueAsString(ocrPayload);

        List<ChatMessage> messages = Arrays.asList(
                new SystemMessage(systemPrompt),
                new UserMessage("OCR_DATA:\n" + userPayload));

        // Set Langfuse-specific attributes on the LLM span
        String fullPrompt = systemPrompt + "\n\nOCR_DATA:\n" + userPayload;

        // Truncate if too long (Langfuse/OpenTelemetry may have limits)
        String inputForLangfuse = fullPrompt.length() > 10000 ? fullPrompt.substring(0, 10000) + "... (truncated)"
                : fullPrompt;

        // Set TRACE-LEVEL attributes on ROOT span (this is what Langfuse displays)
        rootSpan.setAttribute("input", inputForLangfuse);

        // Also set observation-level attributes on the LLM span
        String modelName = System.getenv().getOrDefault("OPENAI_MODEL", "gpt-4o-mini");
        llmSpan.setAttribute("langfuse.observation.input", inputForLangfuse);
        llmSpan.setAttribute("langfuse.observation.type", "generation");
        llmSpan.setAttribute("langfuse.observation.model", modelName);
        llmSpan.setAttribute("gen_ai.system", "openai");
        llmSpan.setAttribute("gen_ai.request.model", modelName);

        System.out.println("[LANGFUSE] Setting trace input on ROOT span (length: " + inputForLangfuse.length() + ")");

        try {
            ChatResponse response = chatModel.chat(messages);
            String responseText = response.aiMessage().text();

            // Truncate response if too long
            String outputForLangfuse = responseText.length() > 10000
                    ? responseText.substring(0, 10000) + "... (truncated)"
                    : responseText;

            // Calculate token usage and costs
            int inputTokens = response.tokenUsage() != null ? (int) response.tokenUsage().inputTokenCount() : 0;
            int outputTokens = response.tokenUsage() != null ? (int) response.tokenUsage().outputTokenCount() : 0;
            int totalTokens = inputTokens + outputTokens;

            // Calculate costs based on GPT-4o-mini pricing
            double inputCost = (inputTokens / 1_000_000.0) * GPT4O_MINI_INPUT_COST_PER_1M;
            double outputCost = (outputTokens / 1_000_000.0) * GPT4O_MINI_OUTPUT_COST_PER_1M;
            double totalCost = inputCost + outputCost;

            // Set TRACE-LEVEL output on ROOT span
            rootSpan.setAttribute("output", outputForLangfuse);

            // Set comprehensive Langfuse attributes on LLM span
            llmSpan.setAttribute("langfuse.observation.output", outputForLangfuse);
            llmSpan.setAttribute("langfuse.observation.usage.input", inputTokens);
            llmSpan.setAttribute("langfuse.observation.usage.output", outputTokens);
            llmSpan.setAttribute("langfuse.observation.usage.total", totalTokens);
            llmSpan.setAttribute("langfuse.observation.usage.unit", "TOKENS");
            llmSpan.setAttribute("langfuse.observation.usage.input_cost", inputCost);
            llmSpan.setAttribute("langfuse.observation.usage.output_cost", outputCost);
            llmSpan.setAttribute("langfuse.observation.usage.total_cost", totalCost);

            // Set OpenTelemetry semantic conventions for LLM
            llmSpan.setAttribute("gen_ai.response.model", modelName);
            llmSpan.setAttribute("gen_ai.usage.input_tokens", inputTokens);
            llmSpan.setAttribute("gen_ai.usage.output_tokens", outputTokens);

            // Add metadata
            llmSpan.setAttribute("langfuse.observation.metadata.provider", "openai");
            llmSpan.setAttribute("langfuse.observation.metadata.model_version", modelName);
            llmSpan.setAttribute("langfuse.observation.metadata.pricing_tier", "standard");

            System.out.println(
                    "[LANGFUSE] Setting trace output on ROOT span (length: " + outputForLangfuse.length() + ")");
            System.out.println("[LANGFUSE] Token usage - Input: " + inputTokens + ", Output: " + outputTokens
                    + ", Total: " + totalTokens);
            System.out.println("[LANGFUSE] Cost - Input: $" + String.format("%.6f", inputCost) + ", Output: $"
                    + String.format("%.6f", outputCost) + ", Total: $" + String.format("%.6f", totalCost));

            return responseText;
        } catch (Exception ex) {
            llmSpan.setAttribute("error", true);
            llmSpan.setAttribute("error.message", ex.getMessage());
            System.err.println("❌ LangChain LLM call failed: " + ex.getMessage());
            ex.printStackTrace();
            throw ex;
        }
    }

    private String buildSystemPrompt() {
        return """
                You are a strict information extraction engine powered by LangChain.
                Convert OCR text into structured TOML ONLY.

                RULES:
                - Output ONLY VALID TOML.
                - No explanations, no markdown formatting, no extra text.
                - Follow EXACT schema structure below:

                file_id = "string"
                run_id = "string"
                document_type = "string"
                warnings = ["string"]
                processing_time_ms = 123

                [[pages]]
                page = 1

                [pages.fields]
                # dynamic keys here

                [[pages.tables]]
                # dynamic keys here

                IMPORTANT:
                - Extract all visible text and data from the OCR results
                - Preserve document structure and grouping
                - Use descriptive field names based on actual content
                - For tables, extract rows and columns accurately
                - If data is unclear or partially illegible, mark as "unreadable" instead of guessing
                """;
    }

    private String cleanResponse(String text) {
        if (text == null)
            return "";
        text = text.trim();
        if (text.startsWith("```toml")) {
            text = text.replace("```toml", "");
        } else if (text.startsWith("```json")) {
            text = text.replace("```json", "");
        }

        if (text.startsWith("```")) {
            text = text.replace("```", "");
        }

        if (text.endsWith("```")) {
            text = text.substring(0, text.length() - 3);
        }

        return text.trim();
    }

    private ExtractionResult createFallbackResult(
            String fileId,
            String runId,
            long t0,
            String warning) throws Exception {
        return new ExtractionResult(
                fileId,
                runId,
                "generic_form",
                List.of(),
                List.of(warning),
                System.currentTimeMillis() - t0);
    }
}
