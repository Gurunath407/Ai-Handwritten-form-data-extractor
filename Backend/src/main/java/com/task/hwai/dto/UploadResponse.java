package com.task.hwai.dto;

import java.util.UUID;

public record UploadResponse(UUID fileId, UUID runId) {}