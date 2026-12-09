package com.example.demo.repository;

import com.example.demo.entity.DeafAppointmentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DeafAppointmentRepository extends JpaRepository<DeafAppointmentRequest, Long> {
    List<DeafAppointmentRequest> findByOrderByCreatedAtDesc();
    List<DeafAppointmentRequest> findByStatus(String status);
}
