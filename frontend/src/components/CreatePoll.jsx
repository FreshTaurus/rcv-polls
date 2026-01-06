import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../shared";
import "./CreatePollStyles.css";

const CreatePoll = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    options: ["", ""],
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData((prev) => ({
      ...prev,
      options: newOptions,
    }));

    if (errors.options) {
      setErrors((prev) => ({
        ...prev,
        options: "",
      }));
    }
  };

  const addOption = () => {
    if (formData.options.length < 20) {
      setFormData((prev) => ({
        ...prev,
        options: [...prev.options, ""],
      }));
    }
  };

  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData((prev) => ({
        ...prev,
        options: newOptions,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.trim().length > 200) {
      newErrors.title = "Title must be 200 characters or less";
    }

    const validOptions = formData.options.filter(
      (opt) => opt.trim().length > 0
    );

    if (validOptions.length < 2) {
      newErrors.options = "At least 2 options are required";
    }

    if (validOptions.length !== new Set(validOptions).size) {
      newErrors.options = "Options must be unique";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const validOptions = formData.options
        .map((opt) => opt.trim())
        .filter((opt) => opt.length > 0);

      const response = await axios.post(
        `${API_URL}/api/polls`,
        {
          title: formData.title.trim(),
          description: formData.description.trim() || null,
          options: validOptions,
        },
        {
          withCredentials: true,
        }
      );

      navigate(`/polls/${response.data.poll.id}`);
    } catch (error) {
      if (error.response?.data?.error) {
        setErrors({ general: error.response.data.error });
      } else {
        setErrors({ general: "An error occurred while creating the poll" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-poll-container">
      <div className="create-poll-form">
        <h2>Create New Poll</h2>

        {errors.general && (
          <div className="error-message">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Poll Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={errors.title ? "error" : ""}
              placeholder="Enter poll title"
              maxLength={200}
            />
            {errors.title && (
              <span className="error-text">{errors.title}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description (optional)</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter poll description"
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Options *</label>
            {formData.options.map((option, index) => (
              <div key={index} className="option-input-group">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className={errors.options ? "error" : ""}
                />
                {formData.options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="remove-option-btn"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            {errors.options && (
              <span className="error-text">{errors.options}</span>
            )}
            {formData.options.length < 20 && (
              <button
                type="button"
                onClick={addOption}
                className="add-option-btn"
              >
                + Add Option
              </button>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" disabled={isLoading} className="submit-btn">
              {isLoading ? "Creating..." : "Create Poll"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="cancel-btn"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePoll;

