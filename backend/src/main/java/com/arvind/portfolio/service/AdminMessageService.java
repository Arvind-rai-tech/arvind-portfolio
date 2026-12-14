package com.arvind.portfolio.service;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.arvind.portfolio.entity.ContactMessage;
import com.arvind.portfolio.repository.ContactRepository;

@Service
public class AdminMessageService {

    private final ContactRepository contactRepository;

    public AdminMessageService(
            ContactRepository contactRepository) {

        this.contactRepository = contactRepository;
    }

    // Get all contact messages
    public List<ContactMessage> getAllMessages() {

        return contactRepository
                .findAllByOrderByCreatedAtDesc();
    }

    // Get single message
    public ContactMessage getMessageById(Long id) {

        return contactRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Message not found"
                        )
                );
    }

    // Get latest 5 messages
    public List<ContactMessage> getRecentMessages() {

        return contactRepository
                .findTop5ByOrderByCreatedAtDesc();
    }

    // Get message statistics
    public Map<String, Long> getMessageStats() {

        long totalMessages = contactRepository.count();

        long unreadMessages =
                contactRepository.countByIsReadFalse();

        long readMessages =
                totalMessages - unreadMessages;

        return Map.of(
                "totalMessages", totalMessages,
                "unreadMessages", unreadMessages,
                "readMessages", readMessages
        );
    }

    // Mark message as read
    @Transactional
    public ContactMessage markAsRead(Long id) {

        ContactMessage message = getMessageById(id);

        message.setRead(true);

        return contactRepository.save(message);
    }

    // Mark message as unread
    @Transactional
    public ContactMessage markAsUnread(Long id) {

        ContactMessage message = getMessageById(id);

        message.setRead(false);

        return contactRepository.save(message);
    }

    // Delete message
    @Transactional
    public void deleteMessage(Long id) {

        ContactMessage message = getMessageById(id);

        contactRepository.delete(message);
    }
}