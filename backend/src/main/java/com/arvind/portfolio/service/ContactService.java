package com.arvind.portfolio.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;

import com.arvind.portfolio.dto.ContactRequest;
import com.arvind.portfolio.entity.ContactMessage;
import com.arvind.portfolio.repository.ContactRepository;

@Service
public class ContactService {

    private static final Logger logger =
            LoggerFactory.getLogger(ContactService.class);

    private final ContactRepository contactRepository;
    private final EmailService emailService;

    public ContactService(
            ContactRepository contactRepository,
            EmailService emailService) {

        this.contactRepository = contactRepository;
        this.emailService = emailService;
    }

    public ContactMessage saveMessage(ContactRequest request) {

        ContactMessage contact = new ContactMessage();

        contact.setName(request.name().trim());
        contact.setEmail(request.email().trim());
        contact.setSubject(request.subject().trim());
        contact.setMessage(request.message().trim());

        contact.setRead(false);
        contact.setEmailSent(false);

        // Save message in MySQL
        ContactMessage savedContact =
                contactRepository.save(contact);

        // Send Gmail notification
        try {

            emailService.sendContactEmail(savedContact);

            savedContact.setEmailSent(true);

        } catch (MailException e) {

            logger.warn(
                "Email notification failed for message ID: {}",
                savedContact.getId()
            );

            savedContact.setEmailSent(false);
        }

        return contactRepository.save(savedContact);
    }
}