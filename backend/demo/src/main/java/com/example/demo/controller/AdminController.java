package com.example.demo.controller;

import com.example.demo.entity.Appointment;
import com.example.demo.entity.DeafAppointmentRequest;
import com.example.demo.entity.BlindAppointmentRequest;
import com.example.demo.service.AppointmentService;
import com.example.demo.service.DeafRequestService;
import com.example.demo.service.BlindRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {
    
    @Autowired
    private AppointmentService appointmentService;
    
    @Autowired
    private DeafRequestService deafService;
    
    @Autowired
    private BlindRequestService blindService;
    
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard() {
        List<Appointment> normalAppointments = appointmentService.getAllAppointments();
        List<DeafAppointmentRequest> deafRequests = deafService.getAllRequests();
        List<BlindAppointmentRequest> blindRequests = blindService.getAllRequests();
        
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("normalCount", normalAppointments.size());
        dashboard.put("deafCount", deafRequests.size());
        dashboard.put("blindCount", blindRequests.size());
        dashboard.put("emergencyCount", normalAppointments.stream().filter(Appointment::isEmergency).count());
        dashboard.put("normalAppointments", normalAppointments);
        dashboard.put("deafRequests", deafRequests);
        dashboard.put("blindRequests", blindRequests);
        
        return ResponseEntity.ok(dashboard);
    }
}