"use client";

import React, { useId, useState } from "react";
import styles from "./MaterialsEnquiry.module.css";

const LandingEnquiry = ({ landingPage = "general", formType }) => {
  const id = useId();
  const [selectedType, setEnquiryType] = useState("service");
  const enquiryType = formType || selectedType;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
    franchiseFormat: "",
    city: "",
    state: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", service: "", message: "", franchiseFormat: "", city: "", state: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!formData.phone.trim()) {
      setError("Phone number is required.");
      return;
    }
    if (enquiryType === "franchise" && (!formData.franchiseFormat || !formData.city.trim() || !formData.state.trim())) {
      setError("Franchise format, city and state are required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        "https://formsubmit.co/ajax/inquiry@mtboss.in",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            service: enquiryType === "franchise" ? `Franchise: ${formData.franchiseFormat}` : formData.service,
            franchiseFormat: formData.franchiseFormat,
            preferredCity: formData.city,
            state: formData.state,
            message: formData.message,
            landingPage: landingPage,
            _subject: `${enquiryType === "franchise" ? "Franchise" : "Service"} Enquiry from ${formData.name} (${landingPage})`,
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setShowThankYou(true);
        resetForm();
      } else {
        throw new Error(result.message || "Submission failed.");
      }
    } catch (err) {
      console.error("Form submission error:", err);
      setError("There was an error submitting the form. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const field = (name, label, placeholder, type = "text", required = false) => (
    <label htmlFor={`${id}-${name}`}>{label}{required ? " *" : ""}
      <input id={`${id}-${name}`} name={name} type={type} placeholder={placeholder} value={formData[name]} onChange={handleChange} required={required} />
    </label>
  );

  return <div className={styles.materialForm}>
    <h3>{enquiryType === "franchise" ? "Become a Franchise Partner" : "Get a Free Consultation"}</h3>
    <p>{enquiryType === "franchise" ? "Enquire for franchise details and opportunities." : "Share your requirements. We'll respond within 24 hours."}</p>
    {!formType && <div className={styles.tabs} role="tablist" aria-label="Enquiry type">
      <button type="button" role="tab" aria-selected={enquiryType === "service"} onClick={() => { setEnquiryType("service"); setError(""); }}>Service Enquiry</button>
      <button type="button" role="tab" aria-selected={enquiryType === "franchise"} onClick={() => { setEnquiryType("franchise"); setError(""); }}>Franchise Enquiry</button>
    </div>}
    <form onSubmit={handleSubmit} noValidate data-privacy-consent="off">
      <div className={styles.row}>
        {field("name", "Full Name", "Your full name", "text", true)}
        {field("phone", "Mobile Number", "10-digit number", "tel", true)}
      </div>
      <div className={styles.row}>
        {field("email", "Email (Optional)", "Enter email", "email")}
        {enquiryType === "franchise" ? <label htmlFor={`${id}-format`}>Franchise Format *
          <select id={`${id}-format`} name="franchiseFormat" value={formData.franchiseFormat} onChange={handleChange} required>
            <option value="">Select format</option><option>City Franchise</option><option>District Franchise</option><option>State Franchise</option><option>Need Guidance</option>
          </select>
        </label> : <label htmlFor={`${id}-service`}>Service Needed
          <select id={`${id}-service`} name="service" value={formData.service} onChange={handleChange}>
            <option value="">Select a service</option>
            {["Construction", "Home Services", "Buy/Sell Property", "Rent Property", "Building Materials", "Franchise", "Others"].map((service) => <option key={service}>{service}</option>)}
          </select>
        </label>}
      </div>
      {enquiryType === "franchise" && <div className={styles.row}>
        {field("city", "Preferred City", "Enter city", "text", true)}
        {field("state", "State", "Enter state", "text", true)}
      </div>}
      <label htmlFor={`${id}-message`}>Message (Optional)
        <textarea id={`${id}-message`} name="message" placeholder="Tell us about your project..." rows={2} value={formData.message} onChange={handleChange} />
      </label>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {showThankYou && <p role="status" className={styles.success}>Thank you! Your enquiry has been submitted. We&apos;ll get back to you within 24 hours.</p>}
      <button type="submit" disabled={isSubmitting} className={styles.submit}>
        {isSubmitting ? "Submitting..." : enquiryType === "franchise" ? "Request Franchise Brochure" : "Submit Enquiry"}
      </button>
    </form>
  </div>;
};

export default LandingEnquiry;
