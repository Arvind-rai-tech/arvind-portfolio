package com.arvind.portfolio.service;

import com.arvind.portfolio.entity.ContactMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Value("${portfolio.contact.email}")
    private String receiverEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendContactEmail(ContactMessage contact) {

        SimpleMailMessage mail = new SimpleMailMessage();

        mail.setFrom(senderEmail);
        mail.setTo(receiverEmail);
        mail.setReplyTo(contact.getEmail());

        mail.setSubject(
            "New Portfolio Inquiry - " + contact.getSubject()
        );

        mail.setText(
            "Hello Arvind,\n\n" +
            "You have received a new message from your portfolio.\n\n" +
            "Name: " + contact.getName() + "\n" +
            "Email: " + contact.getEmail() + "\n" +
            "Subject: " + contact.getSubject() + "\n\n" +
            "Message:\n" + contact.getMessage() + "\n\n" +
            "Received At: " + contact.getCreatedAt() + "\n\n" +
            "Regards,\n" +
            "Arvind Portfolio System"
        );

        mailSender.send(mail);
    }
}