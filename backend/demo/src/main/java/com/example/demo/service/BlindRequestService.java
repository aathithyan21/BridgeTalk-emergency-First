package com.example.demo.service;

import com.example.demo.entity.BlindAppointmentRequest;
import com.example.demo.repository.BlindAppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class BlindRequestService {
    
    @Autowired
    private BlindAppointmentRepository blindRepository;
    
    public BlindAppointmentRequest createRequest(BlindAppointmentRequest request) {
        return blindRepository.save(request);
    }
    
    public List<BlindAppointmentRequest> getAllRequests() {
        return blindRepository.findByOrderByCreatedAtDesc();
    }
    
    public Optional<BlindAppointmentRequest> getRequestById(Long id) {
        return blindRepository.findById(id);
    }
    
    public BlindAppointmentRequest updateRequestStatus(Long id, String status) {
        Optional<BlindAppointmentRequest> optional = blindRepository.findById(id);
        if (optional.isPresent()) {
            BlindAppointmentRequest request = optional.get();
            request.setStatus(status);
            return blindRepository.save(request);
        }
        return null;
    }
    
    public BlindAppointmentRequest extractInfoAndSave(String voiceText, String phone) {
        BlindAppointmentRequest request = new BlindAppointmentRequest();
        request.setVoiceText(voiceText);
        request.setPhone(phone);
        
        // Simple extraction
        String lowerText = voiceText.toLowerCase();
        String extractedName = "";
        if (lowerText.contains("my name is")) {
            int start = lowerText.indexOf("my name is") + 10;
            int end = lowerText.indexOf(" ", start + 5);
            if (end == -1) end = voiceText.length();
            extractedName = voiceText.substring(start, Math.min(end, voiceText.length())).trim();
        } else if (lowerText.contains("i am")) {
            int start = lowerText.indexOf("i am") + 4;
            int end = lowerText.indexOf(" ", start + 3);
            if (end == -1) end = voiceText.length();
            extractedName = voiceText.substring(start, Math.min(end, voiceText.length())).trim();
        }
        
        request.setExtractedName(extractedName);
        
        // Extract symptoms
        String symptoms = voiceText;
        if (lowerText.contains("symptom")) {
            symptoms = voiceText;
        }
        request.setSymptoms(symptoms.length() > 1000 ? symptoms.substring(0, 1000) : symptoms);
        
        return blindRepository.save(request);
    }
}