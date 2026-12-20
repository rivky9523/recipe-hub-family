package org.example.securityproject.dto;

import java.util.List;

public class UserAuthDto {

    private String username;
    private String password; // הסיסמה המוצפנת (BCrypt) מה-DB
    private List<String> roles; // למשל: ["ROLE_USER", "ROLE_ADMIN"]

    // Getters, Setters ו-Constructors
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public List<String> getRoles() { return roles; }
    public void setRoles(List<String> roles) { this.roles = roles; }

    private boolean blocked; // חסום על ידי המנהל
    public boolean isBlocked() { return blocked; }
    public void setBlocked(boolean blocked) { this.blocked = blocked; }


}
