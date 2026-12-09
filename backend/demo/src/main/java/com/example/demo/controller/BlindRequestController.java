package com.example.demo.controller;

import com.example.demo.entity.BlindAppointmentRequest;
import com.example.demo.dto.BlindVoiceRequest;
import com.example.demo.service.BlindRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/blind")
@CrossOrigin(origins = "*")
public class BlindRequestController {
    
    @Autowired
    private BlindRequestService blindService;
    
    @PostMapping("/request")
    public ResponseEntity<?> submitBlindRequest(@RequestBody BlindVoiceRequest request) {
        try {
            BlindAppointmentRequest saved = blindService.extractInfoAndSave(
                request.getVoiceText(), 
                request.getPhone()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", saved.getId());
            response.put("status", saved.getStatus());
            response.put("message", "Your voice request has been received. We'll contact you soon.");
            response.put("extractedName", saved.getExtractedName());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<BlindAppointmentRequest>> getAllRequests() {
        return ResponseEntity.ok(blindService.getAllRequests());
    }
    
    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateRequestStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        String status = request.get("status");
        BlindAppointmentRequest updated = blindService.updateRequestStatus(id, status);
        if (updated != null) {
            return ResponseEntity.ok(Map.of("id", updated.getId(), "status", updated.getStatus()));
        }
        return ResponseEntity.notFound().build();
    }
}