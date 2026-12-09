package com.example.demo.controller;

import com.example.demo.entity.DeafAppointmentRequest;
import com.example.demo.dto.StatusUpdateRequest;
import com.example.demo.service.DeafRequestService;
import com.example.demo.service.FileStorageService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/deaf")
@CrossOrigin(origins = "*")
public class DeafRequestController {
    
    @Autowired
    private DeafRequestService deafService;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    @PostMapping("/request")
    public ResponseEntity<?> submitDeafRequest(
            @RequestParam("video") MultipartFile video,
            @RequestParam("fullName") String fullName,
            @RequestParam("phone") String phone,
            @RequestParam(value = "email", required = false) String email,
            @RequestParam("symptoms") String symptoms) {
        
        try {
            // Save video file
            String videoPath = fileStorageService.saveVideo(video);
            String videoFileName = fileStorageService.getFileNameFromPath(videoPath);
            
            // Create request
            DeafAppointmentRequest request = new DeafAppointmentRequest();
            request.setFullName(fullName);
            request.setPhone(phone);
            request.setEmail(email);
            request.setSymptoms(symptoms);
            request.setVideoFileName(videoFileName);
            request.setVideoFilePath(videoPath);
            request.setStatus("PENDING");
            
            DeafAppointmentRequest saved = deafService.createRequest(request);
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", saved.getId());
            response.put("status", saved.getStatus());
            response.put("message", "Your sign language video has been submitted. Hospital will review it.");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<DeafAppointmentRequest>> getAllRequests() {
        return ResponseEntity.ok(deafService.getAllRequests());
    }
    
    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateRequestStatus(@PathVariable Long id, @RequestBody StatusUpdateRequest request) {
        DeafAppointmentRequest updated = deafService.updateRequestStatus(id, request.getStatus(), request.getAdminRemarks());
        if (updated != null) {
            return ResponseEntity.ok(Map.of(
                "id", updated.getId(),
                "status", updated.getStatus(),
                "remarks", updated.getAdminRemarks()
            ));
        }
        return ResponseEntity.notFound().build();
    }
}