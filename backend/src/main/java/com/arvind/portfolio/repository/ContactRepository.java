package com.arvind.portfolio.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.arvind.portfolio.entity.ContactMessage;

@Repository
public interface ContactRepository
        extends JpaRepository<ContactMessage, Long> {

    List<ContactMessage> findAllByOrderByCreatedAtDesc();

    long countByIsReadFalse();

    List<ContactMessage> findTop5ByOrderByCreatedAtDesc();

}