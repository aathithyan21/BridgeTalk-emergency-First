package com.example.demo.dto;

public class BlindVoiceRequest {
    private String voiceText;
    private String phone;
    
    public String getVoiceText() { return voiceText; }
    public void setVoiceText(String voiceText) { this.voiceText = voiceText; }
    
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
}