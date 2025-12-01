package com.pdfextractor.model;

public class Requirement {

    private String requirementId;
    private String contextHeading;
    private String requirementText;   // ✅ new field
    private String keyword;
    private String type;

    // --- Getters and Setters ---

    public String getRequirementId() {
        return requirementId;
    }

    public void setRequirementId(String requirementId) {
        this.requirementId = requirementId;
    }

    public String getContextHeading() {
        return contextHeading;
    }

    public void setContextHeading(String contextHeading) {
        this.contextHeading = contextHeading;
    }

    public String getRequirementText() {
        return requirementText;
    }

    public void setRequirementText(String requirementText) {
        this.requirementText = requirementText;
    }

    public String getKeyword() {
        return keyword;
    }

    public void setKeyword(String keyword) {
        this.keyword = keyword;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
}
