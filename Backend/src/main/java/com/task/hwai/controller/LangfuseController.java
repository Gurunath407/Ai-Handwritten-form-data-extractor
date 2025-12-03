package com.task.hwai.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/v1/langfuse")
@CrossOrigin(origins = "*")
public class LangfuseController {

    @Value("${langfuse.public-key:}")
    private String langfusePublicKey;

    @Value("${langfuse.secret-key:}")
    private String langfuseSecretKey;

    @Value("${langfuse.host:https://cloud.langfuse.com}")
    private String langfuseHost;

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        boolean configured = langfusePublicKey != null && !langfusePublicKey.isBlank() &&
                           langfuseSecretKey != null && !langfuseSecretKey.isBlank();
        
        return ResponseEntity.ok(Map.of(
                "status", "healthy",
                "configured", configured,
                "host", langfuseHost,
                "public_key_present", langfusePublicKey != null && !langfusePublicKey.isBlank()
        ));
    }

    @PostMapping("/test")
    public ResponseEntity<?> testTrace() {
        // In a real implementation, this would trigger a Langfuse trace using the Java SDK.
        // For now, we'll return a success response to verify the endpoint is reachable
        // and that configuration is present.
        
        boolean configured = langfusePublicKey != null && !langfusePublicKey.isBlank() &&
                           langfuseSecretKey != null && !langfuseSecretKey.isBlank();

        if (!configured) {
            return ResponseEntity.status(503).body(Map.of(
                    "success", false,
                    "message", "Langfuse not configured",
                    "configured", false
            ));
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Langfuse test trace triggered (mock)",
                "configured", true
        ));
    }
}
