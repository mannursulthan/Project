package com.smartparking.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.io.File;
import java.nio.file.Files;
import java.util.Map;

@Component
public class MLModelClient {

    private final WebClient webClient;

    public MLModelClient(WebClient webClient) {
        this.webClient = webClient;
    }

    public Map predictFromBytes(byte[] imageBytes) {
        return webClient.post()
                .uri("/predict")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData("file", new ByteArrayResource(imageBytes) {
                    @Override
                    public String getFilename() { return "image.jpg"; }
                }))
                .retrieve()
                .bodyToMono(Map.class)
                .block();
    }

    public Map predictVideo(File videoFile) {
        return webClient.post()
                .uri("/predict-video")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData("video", new FileSystemResource(videoFile)))
                .retrieve()
                .bodyToMono(Map.class)
                .block();
    }
}
