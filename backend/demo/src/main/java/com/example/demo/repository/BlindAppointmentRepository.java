package com.example.demo.repository;

import com.example.demo.entity.BlindAppointmentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BlindAppointmentRepository extends JpaRepository<BlindAppointmentRequest, Long> {
    List<BlindAppointmentRequest> findByOrderByCreatedAtDesc();
    List<BlindAppointmentRequest> findByStatus(String status);
}