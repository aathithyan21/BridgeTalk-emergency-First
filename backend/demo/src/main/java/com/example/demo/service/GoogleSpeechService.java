package com.example.demo.service;

import com.example.demo.config.GoogleCloudConfig;
import com.google.cloud.speech.v1.*;
import com.google.protobuf.ByteString;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class GoogleSpeechService {

    @Autowired
    private GoogleCloudConfig googleCloudConfig;

    public String transcribeAudio(MultipartFile audioFile) throws IOException {
        byte[] audioBytes = audioFile.getBytes();
        ByteString audioData = ByteString.copyFrom(audioBytes);

        RecognitionConfig config = RecognitionConfig.newBuilder()
                .setEncoding(RecognitionConfig.AudioEncoding.WEBM_OPUS)
                .setSampleRateHertz(48000)
                .setLanguageCode("en-US")
                .setEnableAutomaticPunctuation(true)
                .build();

        RecognitionAudio audio = RecognitionAudio.newBuilder()
                .setContent(audioData)
                .build();

        try (SpeechClient speechClient = SpeechClient.create(googleCloudConfig.speechSettings())) {
            RecognizeResponse response = speechClient.recognize(config, audio);
            StringBuilder transcript = new StringBuilder();
            for (SpeechRecognitionResult result : response.getResultsList()) {
                transcript.append(result.getAlternatives(0).getTranscript());
            }
            return transcript.toString();
        }
    }
}