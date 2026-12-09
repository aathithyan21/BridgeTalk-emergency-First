package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
        System.out.println("========================================");
        System.out.println("🚀 BridgeTalk Emergency First Started!");
        System.out.println("📍 Backend: http://localhost:8080");
        System.out.println("📍 Frontend: http://localhost:8080");
        System.out.println("========================================");
    }
}