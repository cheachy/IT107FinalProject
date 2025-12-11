import { signUp } from "./utils/auth.js";

// Store form data for later use
let formData = {};

document.getElementById("signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("new-email").value.trim();
  const password = document.getElementById("new-password").value;
  const first_name = document.getElementById("new-first_name").value.trim();
  const last_name = document.getElementById("new-last_name").value.trim();
  const nick_name = document.getElementById("new-nick_name").value.trim();
  const role = "user"; // default role, can make this dynamic later if needed

  // Store form data
  formData = { email, password, role, first_name, last_name, nick_name };

  // Show custom confirmation popup
  showConfirmationPopup(email);
});

function showConfirmationPopup(email) {
  const confirmationOverlay = document.getElementById("confirmation-overlay");
  const confirmationText = document.getElementById("confirmation");
  
  // Update confirmation message with email
  confirmationText.textContent = `Are you sure you want to create an account with email: "${email}"?`;
  
  // Show the modal overlay
  confirmationOverlay.classList.remove("hidden");
  
  // Add event listeners for Yes/No buttons
  const yesButton = confirmationOverlay.querySelector('button[type="yes"]');
  const noButton = confirmationOverlay.querySelector('button[type="no"]');
  
  // Remove any existing event listeners
  yesButton.replaceWith(yesButton.cloneNode(true));
  noButton.replaceWith(noButton.cloneNode(true));
  
  // Get fresh references after cloning
  const newYesButton = confirmationOverlay.querySelector('button[type="yes"]');
  const newNoButton = confirmationOverlay.querySelector('button[type="no"]');
  
  newYesButton.addEventListener("click", handleConfirmationYes);
  newNoButton.addEventListener("click", handleConfirmationNo);
}

function handleConfirmationYes() {
  // Hide confirmation modal
  document.getElementById("confirmation-overlay").classList.add("hidden");
  
  // Proceed with signup
  proceedWithSignup();
}

function handleConfirmationNo() {
  // Hide confirmation modal
  document.getElementById("confirmation-overlay").classList.add("hidden");
  
  // Do nothing - user cancelled
}

async function proceedWithSignup() {
  const { email, password, role, first_name, last_name, nick_name } = formData;
  
  // Import validation functions
  const { validateEmail, validatePassword, sanitizeInput } = await import("./utils/security.js");
  
  // Validate email format
  if (!validateEmail(email)) {
    const errorNotification = document.getElementById("signup-error-notification");
    const errorMessage = document.getElementById("signup-error-message");
    if (errorNotification && errorMessage) {
      errorMessage.textContent = "Please enter a valid email address.";
      errorNotification.classList.remove("hidden");
    }
    return;
  }

  // Validate password strength
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    const errorNotification = document.getElementById("signup-error-notification");
    const errorMessage = document.getElementById("signup-error-message");
    if (errorNotification && errorMessage) {
      errorMessage.textContent = passwordValidation.message;
      errorNotification.classList.remove("hidden");
    }
    return;
  }

  // Validate name fields
  if (!first_name || first_name.trim().length < 1) {
    const errorNotification = document.getElementById("signup-error-notification");
    const errorMessage = document.getElementById("signup-error-message");
    if (errorNotification && errorMessage) {
      errorMessage.textContent = "First name is required.";
      errorNotification.classList.remove("hidden");
    }
    return;
  }

  if (!last_name || last_name.trim().length < 1) {
    const errorNotification = document.getElementById("signup-error-notification");
    const errorMessage = document.getElementById("signup-error-message");
    if (errorNotification && errorMessage) {
      errorMessage.textContent = "Last name is required.";
      errorNotification.classList.remove("hidden");
    }
    return;
  }

  if (!nick_name || nick_name.trim().length < 1) {
    const errorNotification = document.getElementById("signup-error-notification");
    const errorMessage = document.getElementById("signup-error-message");
    if (errorNotification && errorMessage) {
      errorMessage.textContent = "Nickname is required.";
      errorNotification.classList.remove("hidden");
    }
    return;
  }

  // Sanitize inputs
  const sanitizedData = {
    email: email.trim().toLowerCase(),
    password: password,
    role: role,
    first_name: sanitizeInput(first_name),
    last_name: sanitizeInput(last_name),
    nick_name: sanitizeInput(nick_name)
  };
  
  // Inline notification elements
  const errorNotification = document.getElementById("signup-error-notification");
  const errorMessage = document.getElementById("signup-error-message");
  
  // Reset previous state
  if (errorNotification) {
    errorNotification.classList.add("hidden");
    errorNotification.classList.remove("success");
    if (errorMessage) {
      errorMessage.textContent = "";
    }
  }
  
  const { data, error } = await signUp(
    sanitizedData.email, 
    sanitizedData.password, 
    sanitizedData.role, 
    sanitizedData.first_name, 
    sanitizedData.last_name, 
    sanitizedData.nick_name
  );

  if (error || !data) {
    if (errorNotification && errorMessage) {
      errorMessage.textContent = "You are already registered. Please sign in to your account.";
      errorNotification.classList.remove("hidden");
    }
  } else {
    if (errorNotification && errorMessage) {
      errorNotification.classList.add("success");
      errorMessage.textContent = "Signup successful! Please check your email to confirm your account.";
      errorNotification.classList.remove("hidden");
    }
    // Redirect after short delay
    setTimeout(() => {
      window.location.href = "index.html";
    }, 2000);
  }
}
