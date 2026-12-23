
"use strict";

// ========================================
// RESUMEPRO - ADVANCED RESUME BUILDER
// ========================================

const STORAGE_KEY = "resumePro_v2";

const DEFAULT_PHOTO =
    "https://placehold.co/120x120/eaf0f8/102747?text=PHOTO";

let profileImage = DEFAULT_PHOTO;
let saveTimer;


// ========================================
// ELEMENT SELECTORS
// ========================================

const form = document.getElementById("resumeForm");

const educationList = document.getElementById("educationList");
const experienceList = document.getElementById("experienceList");
const projectList = document.getElementById("projectList");

const saveStatus = document.getElementById("saveStatus");


// ========================================
// DYNAMIC FORM GENERATOR
// ========================================

function createEntry(type, values = {}) {

    const card = document.createElement("div");

    card.className = "entry-card";
    card.dataset.type = type;

    let fields = "";

    if (type === "education") {

        fields = `
            <input data-field="degree"
                placeholder="Degree / Qualification"
                value="${escapeAttribute(values.degree)}">

            <input data-field="college"
                placeholder="College / University"
                value="${escapeAttribute(values.college)}">

            <input data-field="year"
                placeholder="Year of Graduation"
                value="${escapeAttribute(values.year)}">

            <input data-field="grade"
                placeholder="CGPA / Percentage"
                value="${escapeAttribute(values.grade)}">
        `;

    }

    else if (type === "experience") {

        fields = `
            <input data-field="role"
                placeholder="Job Title / Internship"
                value="${escapeAttribute(values.role)}">

            <input data-field="company"
                placeholder="Company Name"
                value="${escapeAttribute(values.company)}">

            <input data-field="duration"
                placeholder="Duration"
                value="${escapeAttribute(values.duration)}">

            <textarea data-field="description"
                placeholder="Responsibilities and achievements..."
            >${escapeHTML(values.description)}</textarea>
        `;

    }

    else if (type === "project") {

        fields = `
            <input data-field="name"
                placeholder="Project Title"
                value="${escapeAttribute(values.name)}">

            <input data-field="technology"
                placeholder="Technologies Used"
                value="${escapeAttribute(values.technology)}">

            <input data-field="link"
                placeholder="Project URL (optional)"
                value="${escapeAttribute(values.link)}">

            <textarea data-field="description"
                placeholder="Project Description..."
            >${escapeHTML(values.description)}</textarea>
        `;

    }

    card.innerHTML = `
        ${fields}
        <button type="button" class="remove-button">
            Remove Entry ×
        </button>
    `;

    return card;
}


// ========================================
// SAFE TEXT HELPERS
// ========================================

function escapeHTML(value = "") {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}

function escapeAttribute(value = "") {
    return escapeHTML(value);
}


// ========================================
// ADD ENTRY BUTTONS
// ========================================

document.getElementById("addEducation")
    .addEventListener("click", () => {
        educationList.appendChild(createEntry("education"));
        updateResume();
    });

document.getElementById("addExperience")
    .addEventListener("click", () => {
        experienceList.appendChild(createEntry("experience"));
        updateResume();
    });

document.getElementById("addProject")
    .addEventListener("click", () => {
        projectList.appendChild(createEntry("project"));
        updateResume();
    });


// ========================================
// REMOVE ENTRY
// ========================================

document.addEventListener("click", function(event) {

    if (event.target.classList.contains("remove-button")) {

        event.target.closest(".entry-card").remove();

        updateResume();

    }

});


// ========================================
// GET DYNAMIC ENTRIES
// ========================================

function getEntries(container) {

    return [...container.querySelectorAll(".entry-card")]
        .map(card => {

            const result = {};

            card.querySelectorAll("[data-field]")
                .forEach(input => {

                    result[input.dataset.field] = input.value.trim();

                });

            return result;

        });

}


// ========================================
// COLLECT ALL FORM DATA
// ========================================

function getResumeData() {

    return {

        name: document.getElementById("name").value.trim(),

        title: document.getElementById("title").value.trim(),

        email: document.getElementById("email").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        address: document.getElementById("address").value.trim(),

        linkedin: document.getElementById("linkedin").value.trim(),

        github: document.getElementById("github").value.trim(),

        objective: document.getElementById("objective").value.trim(),

        education: getEntries(educationList),

        experience: getEntries(experienceList),

        skills: document.getElementById("skills").value,

        projects: getEntries(projectList),

        certificates: document.getElementById("certificates").value.trim(),

        photo: profileImage,

        template: document.getElementById("template").value

    };

}


// ========================================
// UPDATE TEXT SAFELY
// ========================================

function setText(id, value, fallback = "") {

    document.getElementById(id).textContent =
        value || fallback;

}


// ========================================
// CREATE RESUME ITEM
// ========================================

function createResumeItem(title, meta, description) {

    const item = document.createElement("div");

    item.className = "resume-item";

    const heading = document.createElement("h4");
    heading.textContent = title;

    item.appendChild(heading);

    if (meta) {

        const metaElement = document.createElement("div");

        metaElement.className = "item-meta";
        metaElement.textContent = meta;

        item.appendChild(metaElement);

    }

    if (description) {

        const paragraph = document.createElement("p");

        paragraph.textContent = description;

        item.appendChild(paragraph);

    }

    return item;

}


// ========================================
// CREATE LINK SAFELY
// ========================================

function addResumeLink(container, value, label) {

    if (!value) return;

    try {

        const url = new URL(value);

        if (!["http:", "https:"].includes(url.protocol)) return;

        const link = document.createElement("a");

        link.href = url.href;
        link.textContent = label;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        container.appendChild(link);

    } catch {

        // Invalid URL is ignored.

    }

}


// ========================================
// UPDATE RESUME PREVIEW
// ========================================

function updateResume() {

    const data = getResumeData();

    // Personal information

    setText("outName", data.name, "YOUR NAME");

    setText("outTitle", data.title, "Professional Title");

    setText(
        "outContact",
        [data.email, data.phone, data.address]
            .filter(Boolean)
            .join(" | "),
        "Email | Phone | Address"
    );

    document.getElementById("resumePhoto").src = data.photo;

    // Profile links

    const links = document.getElementById("outLinks");

    links.replaceChildren();

    addResumeLink(links, data.linkedin, "LinkedIn");

    addResumeLink(links, data.github, "GitHub");


    // Objective

    setText(
        "outObjective",
        data.objective,
        "Your career objective will appear here."
    );


    // Education

    const educationOutput = document.getElementById("outEducation");

    educationOutput.replaceChildren();

    data.education.forEach(item => {

        if (!item.degree && !item.college) return;

        educationOutput.appendChild(
            createResumeItem(
                item.degree || "Education",
                [item.college, item.year, item.grade]
                    .filter(Boolean).join(" | "),
                ""
            )
        );

    });


    // Experience

    const experienceOutput = document.getElementById("outExperience");

    experienceOutput.replaceChildren();

    data.experience.forEach(item => {

        if (!item.role && !item.company) return;

        experienceOutput.appendChild(
            createResumeItem(
                item.role || "Experience",
                [item.company, item.duration]
                    .filter(Boolean).join(" | "),
                item.description
            )
        );

    });


    // Skills

    const skillOutput = document.getElementById("outSkills");

    skillOutput.replaceChildren();

    data.skills.split(",")
        .map(skill => skill.trim())
        .filter(Boolean)
        .forEach(skill => {

            const tag = document.createElement("span");

            tag.textContent = skill;

            skillOutput.appendChild(tag);

        });


    // Projects

    const projectOutput = document.getElementById("outProjects");

    projectOutput.replaceChildren();

    data.projects.forEach(item => {

        if (!item.name && !item.description) return;

        const project = createResumeItem(
            item.name || "Project",
            item.technology,
            item.description
        );

        if (item.link) {

            const linkContainer = document.createElement("div");

            addResumeLink(linkContainer, item.link, "View Project");

            project.appendChild(linkContainer);

        }

        projectOutput.appendChild(project);

    });


    // Certifications

    setText(
        "outCertificates",
        data.certificates,
        "No certifications added."
    );


    // Apply selected template

    const resume = document.getElementById("resume");

    resume.className = "resume " + data.template;

}


// ========================================
// AUTOMATIC LIVE PREVIEW
// ========================================

form.addEventListener("input", function() {

    updateResume();

    scheduleAutoSave();

});

document.getElementById("template")
    .addEventListener("change", function() {

        updateResume();

        scheduleAutoSave();

    });


// ========================================
// PROFILE PHOTO UPLOAD
// ========================================

document.getElementById("photo")
    .addEventListener("change", function() {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            alert("Please select a valid image.");

            this.value = "";

            return;

        }

        if (file.size > 2 * 1024 * 1024) {

            alert("Image size must be below 2 MB.");

            this.value = "";

            return;

        }

        const reader = new FileReader();

        reader.onload = function(event) {

            profileImage = event.target.result;

            document.getElementById("profilePreview").src =
                profileImage;

            updateResume();

            scheduleAutoSave();

        };

        reader.readAsDataURL(file);

    });


// ========================================
// SAVE DATA TO LOCAL STORAGE
// ========================================

function saveResume(showMessage = true) {

    try {

        const data = getResumeData();

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );

        if (showMessage) {

            saveStatus.textContent = "✓ Resume saved successfully!";

        }

        return true;

    } catch (error) {

        console.error(error);

        saveStatus.textContent =
            "Unable to save. Try a smaller profile image.";

        return false;

    }

}


// ========================================
// AUTOMATIC SAVE
// ========================================

function scheduleAutoSave() {

    clearTimeout(saveTimer);

    saveStatus.textContent = "Saving changes...";

    saveTimer = setTimeout(() => {

        saveResume(false);

        saveStatus.textContent =
            "✓ Changes saved automatically.";

    }, 700);

}


// ========================================
// MANUAL SAVE BUTTON
// ========================================

document.getElementById("saveButton")
    .addEventListener("click", function() {

        saveResume(true);

    });


// ========================================
// RESTORE SAVED DATA
// ========================================

function loadResume() {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return false;

    try {

        const data = JSON.parse(saved);

        const simpleFields = [
            "name",
            "title",
            "email",
            "phone",
            "address",
            "linkedin",
            "github",
            "objective",
            "skills",
            "certificates"
        ];

        simpleFields.forEach(id => {

            const element = document.getElementById(id);

            element.value = data[id] || "";

        });


        // Restore dynamic entries

        educationList.replaceChildren();

        experienceList.replaceChildren();

        projectList.replaceChildren();

        (data.education || []).forEach(item => {

            educationList.appendChild(
                createEntry("education", item)
            );

        });

        (data.experience || []).forEach(item => {

            experienceList.appendChild(
                createEntry("experience", item)
            );

        });

        (data.projects || []).forEach(item => {

            projectList.appendChild(
                createEntry("project", item)
            );

        });


        // Restore photo

        profileImage = data.photo || DEFAULT_PHOTO;

        document.getElementById("profilePreview").src =
            profileImage;

        // Restore template

        document.getElementById("template").value =
            ["modern", "classic", "professional"]
                .includes(data.template) ? data.template : "modern";

        updateResume();

        saveStatus.textContent = "✓ Your previous resume was restored.";

        return true;

    } catch (error) {

        console.error("Could not restore resume:", error);

        saveStatus.textContent =
            "Saved data could not be loaded.";

        return false;

    }

}


// ========================================
// CLEAR ALL SAVED DATA
// ========================================

document.getElementById("clearButton")
    .addEventListener("click", function() {

        const confirmed = confirm(
            "Are you sure you want to delete all resume information?"
        );

        if (!confirmed) return;

        localStorage.removeItem(STORAGE_KEY);

        clearTimeout(saveTimer);

        form.reset();

        educationList.replaceChildren();

        experienceList.replaceChildren();

        projectList.replaceChildren();

        profileImage = DEFAULT_PHOTO;

        document.getElementById("profilePreview").src =
            DEFAULT_PHOTO;

        document.getElementById("resumePhoto").src =
            DEFAULT_PHOTO;

        document.getElementById("template").value = "modern";

        updateResume();

        saveStatus.textContent = "All resume data has been cleared.";

    });


// ========================================
// GENERATE RESUME
// ========================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    updateResume();

    saveResume(false);

    alert("Your professional resume is ready!");

    document.getElementById("preview").scrollIntoView({
        behavior: "smooth"
    });

});


// ========================================
// PDF / PRINT
// ========================================

function downloadResume() {

    updateResume();

    window.print();

}

document.getElementById("downloadTop")
    .addEventListener("click", downloadResume);

document.getElementById("downloadPreview")
    .addEventListener("click", downloadResume);


// ========================================
// INITIALIZE APPLICATION
// ========================================

function initializeApp() {

    loadResume();

    // Create an initial education entry if no saved entries exist.

    if (educationList.children.length === 0) {

        educationList.appendChild(
            createEntry("education")
        );

    }

    updateResume();

    console.log("ResumePro Version 2.0 initialized!");

}

initializeApp();
