package com.arvind.portfolio.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.arvind.portfolio.entity.ContactMessage;
import com.arvind.portfolio.service.AdminMessageService;

@RestController
@RequestMapping("/api/admin/messages")
public class AdminMessageController {

    private final AdminMessageService adminMessageService;

    public AdminMessageController(
            AdminMessageService adminMessageService) {

        this.adminMessageService = adminMessageService;
    }

    // Get all messages
    @GetMapping
    public ResponseEntity<List<ContactMessage>> getAllMessages() {

        return ResponseEntity.ok(
                adminMessageService.getAllMessages()
        );
    }

    // Get message by ID
    @GetMapping("/{id}")
    public ResponseEntity<ContactMessage> getMessageById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminMessageService.getMessageById(id)
        );
    }

    // Get latest 5 messages
    @GetMapping("/recent")
    public ResponseEntity<List<ContactMessage>> getRecentMessages() {

        return ResponseEntity.ok(
                adminMessageService.getRecentMessages()
        );
    }

    // Get message statistics
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getMessageStats() {

        return ResponseEntity.ok(
                adminMessageService.getMessageStats()
        );
    }

    // Mark message as read
    @PatchMapping("/{id}/read")
    public ResponseEntity<ContactMessage> markAsRead(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminMessageService.markAsRead(id)
        );
    }

    // Mark message as unread
    @PatchMapping("/{id}/unread")
    public ResponseEntity<ContactMessage> markAsUnread(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminMessageService.markAsUnread(id)
        );
    }

    // Delete message
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteMessage(
            @PathVariable Long id) {

        adminMessageService.deleteMessage(id);

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message", "Message deleted successfully"
                )
        );
    }
}