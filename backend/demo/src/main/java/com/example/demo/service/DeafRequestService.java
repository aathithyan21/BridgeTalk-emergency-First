package com.example.demo.service;

import com.example.demo.entity.DeafAppointmentRequest;
import com.example.demo.repository.DeafAppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class DeafRequestService {
    
    @Autowired
    private DeafAppointmentRepository deafRepository;
    
    public DeafAppointmentRequest createRequest(DeafAppointmentRequest request) {
        return deafRepository.save(request);
    }
    
    public List<DeafAppointmentRequest> getAllRequests() {
        return deafRepository.findByOrderByCreatedAtDesc();
    }
    
    public Optional<DeafAppointmentRequest> getRequestById(Long id) {
        return deafRepository.findById(id);
    }
    
    public DeafAppointmentRequest updateRequestStatus(Long id, String status, String remarks) {
        Optional<DeafAppointmentRequest> optional = deafRepository.findById(id);
        if (optional.isPresent()) {
            DeafAppointmentRequest request = optional.get();
            request.setStatus(status);
            if (remarks != null) {
                request.setAdminRemarks(remarks);
            }
            return deafRepository.save(request);
        }
        return null;
    }
}