package com.task.hwai.dto;

public record RunResponse(
        RunStatus status,
        ExtractionResult result,
        String error
) {}