
import { supabase } from "./supabase.js";
console.log("ADMIN JS FILE LOADED");

const ADMIN_ID = "e9874f2b-d7c6-482c-9096-2fcb0d5a1fdb";

const adminLoginForm = document.getElementById("adminLoginForm");
const adminLogoutButton = document.getElementById("adminLogoutButton");
const loginMessage = document.getElementById("loginMessage");
const profileMessage = document.getElementById("profileMessage");
const profile1Name = document.getElementById("profile1Name");
const profile1Balance = document.getElementById("profile1Balance");
const profile1Currency = document.getElementById("profile1Currency");
const profile1AccountNumber = document.getElementById("profile1AccountNumber");
const saveProfile1Button = document.getElementById("saveProfile1Button");
const profile1Message = document.getElementById("profile1Message");

let profile1Id = null;
const profile1Transactions = document.getElementById("profile1Transactions");
const profile1TransactionMessage = document.getElementById("profile1TransactionMessage");

const extraTransactions = document.getElementById("extraTransactions");
const addTransactionButton = document.getElementById("addTransactionButton");
const saveProfileButton = document.getElementById("saveProfileButton");
const deleteProfileButton = document.getElementById("deleteProfileButton");

const activeProfile = document.getElementById("activeProfile");
const activeProfileMessage = document.getElementById("activeProfileMessage");

let transactionCount = 0;
let profile2Id = null;

function showProfileMessage(message, success = false) {
  profileMessage.textContent = message;
  profileMessage.style.color = success ? "#075c3b" : "#b33b3b";
}

// ADMIN LOGIN
adminLoginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  loginMessage.textContent = "Signing in...";

  const email = document.getElementById("adminEmail").value;
  const password = document.getElementById("adminPassword").value;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginMessage.textContent = "Login failed. Check your email and password.";
    return;
  }

  if (data.user.id !== ADMIN_ID) {
    await supabase.auth.signOut();
    loginMessage.textContent = "You are not authorised to access this admin portal.";
    return;
  }

  document.getElementById("adminLogin").hidden = true;
  document.getElementById("adminDashboard").hidden = false;

  await loadProfiles();
  resetInactivityTimer();
});

// ADMIN LOGOUT
adminLogoutButton.addEventListener("click", async function() {
  adminLogoutButton.disabled = true;

  const { error } = await supabase.auth.signOut();

  adminLogoutButton.disabled = false;

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  document.getElementById("adminDashboard").hidden = true;
  document.getElementById("adminLogin").hidden = false;

  adminLoginForm.reset();
  loginMessage.textContent = "You have logged out.";
});
// LOAD PROFILES
async function loadProfiles() {
  const { data, error } = await supabase
    .from("vpb_profiles")
    .select("*")
    .in("profile_key", ["profile1", "profile2"]);

  if (error) {
    showProfileMessage("Could not load profiles: " + error.message);
    return;
  }

  const dora = data.find(p => p.profile_key === "profile1");
  const second = data.find(p => p.profile_key === "profile2");
  if (dora) {
    profile1Id = dora.id;
  
    profile1Name.value = dora.display_name;
    profile1Balance.value = dora.balance;
    profile1Currency.value = dora.currency;
    profile1AccountNumber.value = dora.account_number;
    await loadProfile1Transactions();
  }

  const currentlyActive = data.find(p => p.is_active === true);

  if (currentlyActive) {
    activeProfile.value = currentlyActive.profile_key;
  
    activeProfileMessage.textContent =
      `Currently selected: ${currentlyActive.display_name} | ${currentlyActive.currency} ${Number(currentlyActive.balance).toFixed(2)} | Account: ${currentlyActive.account_number}`;
  }

  profile2Id = second.id;

  document.getElementById("profileName").value = second.display_name;
  document.getElementById("profileBalance").value = second.balance;
  document.getElementById("profileCurrency").value = second.currency;
  document.getElementById("profileAccountNumber").value = second.account_number;

  await loadAdditionalTransactions();
}

// LOAD PROFILE 1 TRANSACTIONS

async function loadProfile1Transactions() {
  profile1Transactions.innerHTML = "";
  profile1TransactionMessage.textContent = "";

  if (!profile1Id) return;

  const { data, error } = await supabase
    .from("vpb_transactions")
    .select("*")
    .eq("profile_id", profile1Id)
    .order("transaction_date", { ascending: false });

  if (error) {
    profile1TransactionMessage.textContent =
      "Could not load transactions: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    profile1Transactions.textContent = "No transactions found.";
    return;
  }

  data.forEach(transaction => {
    const row = document.createElement("div");

    row.style.cssText =
      "padding:15px; margin-top:15px; border:1px solid #dce5df; border-radius:8px;";

    row.innerHTML = `
      <h4>Transaction</h4>

      <label>Description</label>
      <input type="text" class="p1-description">

      <label>Amount</label>
      <input type="number" class="p1-amount" min="0" step="0.01">

      <label>Transaction Type</label>
      <select class="p1-type">
        <option value="sent">Sent</option>
        <option value="received">Received</option>
      </select>

      <label>Date</label>
      <input type="date" class="p1-date">

      <label>Status</label>
      <input type="text" class="p1-status"
        placeholder="Enter transaction status">

      <label>Recipient's Name</label>
      <input type="text" class="p1-recipient">

      <label>Recipient's Account Number</label>
      <input type="text" class="p1-recipient-account">

      <label>Receiving Bank</label>
      <input type="text" class="p1-recipient-bank">

      <button type="button" class="p1-save" style="margin-top:12px;">
      Save Changes
    </button>
    
    <button type="button" class="p1-delete"
      style="margin-top:12px; background:#a43c3c; color:white;">
      Delete Transaction
    </button>
    
    <p class="p1-message"></p>
    `;

    const description = row.querySelector(".p1-description");
    const amount = row.querySelector(".p1-amount");
    const type = row.querySelector(".p1-type");
    const date = row.querySelector(".p1-date");
    const status = row.querySelector(".p1-status");
    const recipient = row.querySelector(".p1-recipient");
    const recipientAccount = row.querySelector(".p1-recipient-account");
    const recipientBank = row.querySelector(".p1-recipient-bank");
    const saveButton = row.querySelector(".p1-save");
const deleteButton = row.querySelector(".p1-delete");
const message = row.querySelector(".p1-message");

if ((transaction.status || "").trim().toUpperCase() === "COMPLETED") {
  deleteButton.hidden = true;
}

    description.value = transaction.description || "";
    amount.value = transaction.amount;
    type.value = transaction.transaction_type || "sent";

    date.value = transaction.transaction_date
      ? transaction.transaction_date.slice(0, 10)
      : "";

    status.value = transaction.status || "";
    recipient.value = transaction.recipient_name || "";
    recipientAccount.value = transaction.recipient_account || "";
    recipientBank.value = transaction.recipient_bank || "";

    saveButton.addEventListener("click", async function() {
      if (
        !description.value.trim() ||
        amount.value === "" ||
        !Number.isFinite(Number(amount.value)) ||
        Number(amount.value) <= 0 ||
        !date.value
      ) {
        message.textContent = "Enter a valid description, amount and date.";
        return;
      }

      saveButton.disabled = true;
      message.textContent = "Saving...";

      const { error } = await supabase
        .from("vpb_transactions")
        .update({
          description: description.value.trim(),
          amount: Number(amount.value),
          transaction_type: type.value,
          transaction_date: new Date(date.value + "T12:00:00").toISOString(),
          status: status.value.trim() || null,
          recipient_name: recipient.value.trim() || null,
          recipient_account: recipientAccount.value.trim() || null,
          recipient_bank: recipientBank.value.trim() || null
        })
        .eq("id", transaction.id)
        .eq("profile_id", profile1Id);

      saveButton.disabled = false;

      if (error) {
        message.textContent = "Save failed: " + error.message;
        return;
      }

      message.textContent = "Transaction updated successfully.";
      message.style.color = "#075c3b";
    });
    deleteButton.addEventListener("click", async function() {
      if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
      }
    
      deleteButton.disabled = true;
      message.textContent = "Deleting...";
    
      const { error } = await supabase
        .from("vpb_transactions")
        .delete()
        .eq("id", transaction.id)
        .eq("profile_id", profile1Id);
    
      deleteButton.disabled = false;
    
      if (error) {
        message.textContent = "Delete failed: " + error.message;
        return;
      }
    
      row.remove();
    });

    profile1Transactions.appendChild(row);
  });
}

// LOAD PROFILE 2 TRANSACTIONS
async function loadAdditionalTransactions() {
  extraTransactions.innerHTML = "";
  transactionCount = 0;

  if (!profile2Id) return;

  const { data, error } = await supabase
  .from("vpb_transactions")
  .select("*")
  .eq("profile_id", profile2Id)
  .order("transaction_date", { ascending: true });

  if (error) {
    showProfileMessage("Could not load transactions: " + error.message);
    return;
  }

  data.forEach(transaction => {
    createTransactionRow(transaction);
  });
}

// CREATE TRANSACTION FORM ROW
function createTransactionRow(savedTransaction = null) {

  transactionCount++;

  const transaction = document.createElement("div");

  transaction.style.cssText =
    "padding:15px; margin-top:15px; border:1px solid #dce5df; border-radius:8px;";

  transaction.innerHTML = `
    <h4>Additional Transaction ${transactionCount}</h4>

    <label>Description</label>
    <input type="text" class="transaction-description"
      placeholder="Transaction description">

    <label>Amount</label>
    <input type="number" class="transaction-amount"
      min="0" step="0.01" placeholder="Enter amount">

    <label>Transaction Type</label>
    <select class="transaction-type">
      <option value="sent">Sent</option>
      <option value="received">Received</option>
    </select>

    <label>Date</label>
    <input type="date" class="transaction-date">

    <button type="button" class="save-transaction"
      style="margin-top:12px;">
      Save Transaction
    </button>

    <button type="button" class="remove-transaction"
      style="margin-top:12px; background:#a43c3c;">
      Remove Transaction
    </button>

    <p class="transaction-message"></p>
  `;

  const description = transaction.querySelector(".transaction-description");
  const amount = transaction.querySelector(".transaction-amount");
  const type = transaction.querySelector(".transaction-type");
  const date = transaction.querySelector(".transaction-date");
  const saveButton = transaction.querySelector(".save-transaction");
  const removeButton = transaction.querySelector(".remove-transaction");
  if (savedTransaction && !savedTransaction.is_additional) {
    removeButton.hidden = true;
  }
  const message = transaction.querySelector(".transaction-message");

  if (savedTransaction) {
    description.value = savedTransaction.description;
    amount.value = savedTransaction.amount;
    type.value = savedTransaction.transaction_type || "sent";

    date.value = savedTransaction.transaction_date
      ? savedTransaction.transaction_date.slice(0, 10)
      : "";
  } else {
    date.value = new Date().toISOString().slice(0, 10);
  }

  let transactionId = savedTransaction ? savedTransaction.id : null;

  saveButton.addEventListener("click", async function() {
    if (!profile2Id) {
      message.textContent = "Save Profile 2 before adding transactions.";
      return;
    }

    if (!description.value.trim() || amount.value === "" ||
        !Number.isFinite(Number(amount.value)) || Number(amount.value) <= 0 ||
        !date.value) {
      message.textContent = "Complete all transaction fields with a valid amount.";
      return;
    }

    saveButton.disabled = true;
    message.textContent = "Saving...";

    const transactionData = {
      profile_id: profile2Id,
      description: description.value.trim(),
      amount: Number(amount.value),
      transaction_type: type.value,
      transaction_date: new Date(date.value + "T12:00:00").toISOString(),
      is_additional: true
    };

    let result;

    if (transactionId) {
      result = await supabase
        .from("vpb_transactions")
        .update(transactionData)
        .eq("id", transactionId);
    } else {
      result = await supabase
        .from("vpb_transactions")
        .insert(transactionData)
        .select()
        .single();
    }

    saveButton.disabled = false;

    if (result.error) {
      message.textContent = "Save failed: " + result.error.message;
      return;
    }

    if (result.data) {
      transactionId = result.data.id;
    }

    message.textContent = "Transaction saved successfully.";
    message.style.color = "#075c3b";
  });

  removeButton.addEventListener("click", async function() {
    if (transactionId) {
      removeButton.disabled = true;

      const { error } = await supabase
        .from("vpb_transactions")
        .delete()
        .eq("id", transactionId);

      removeButton.disabled = false;

      if (error) {
        message.textContent = "Delete failed: " + error.message;
        return;
      }
    }

    transaction.remove();
    transactionCount--;
    updateTransactionTitles();
  });

  extraTransactions.appendChild(transaction);
}

// ADD TRANSACTION
addTransactionButton.addEventListener("click", function() {

  createTransactionRow();
  showProfileMessage("", true);
});

// UPDATE NUMBERING
function updateTransactionTitles() {
  Array.from(extraTransactions.children).forEach((item, index) => {
    item.querySelector("h4").textContent =
      "Additional Transaction " + (index + 1);
  });
}

// SAVE PROFILE 1
saveProfile1Button.addEventListener("click", async function() {
  const name = profile1Name.value.trim();
  const balance = profile1Balance.value;
  const currency = profile1Currency.value;
  const accountNumber = profile1AccountNumber.value.trim();

  if (!name || !accountNumber || balance === "" ||
      !Number.isFinite(Number(balance)) || Number(balance) < 0) {
    profile1Message.textContent =
      "Enter a name, account number and valid balance.";
    return;
  }

  saveProfile1Button.disabled = true;
  profile1Message.textContent = "Saving Profile 1...";

  const { data, error } = await supabase
    .from("vpb_profiles")
    .update({
      display_name: name,
      balance: Number(balance),
      currency,
      account_number: accountNumber
    })
    .eq("profile_key", "profile1")
    .select()
    .single();

  saveProfile1Button.disabled = false;

  if (error) {
    profile1Message.textContent = "Save failed: " + error.message;
    return;
  }

  profile1Id = data.id;
  profile1Message.textContent = "Profile 1 saved successfully.";
  profile1Message.style.color = "#075c3b";

  if (activeProfile.value === "profile1") {
    activeProfileMessage.textContent =
      `Currently selected: ${data.display_name} | ${data.currency} ${Number(data.balance).toFixed(2)} | Account: ${data.account_number}`;
  }
});
// SAVE PROFILE 2
saveProfileButton.addEventListener("click", async function() {
  const name = document.getElementById("profileName").value.trim();
  const balance = document.getElementById("profileBalance").value;
  const currency = document.getElementById("profileCurrency").value;
  const accountNumber = document.getElementById("profileAccountNumber").value.trim();

  if (!name || !accountNumber || balance === "" ||
      !Number.isFinite(Number(balance)) || Number(balance) < 0) {
    showProfileMessage("Enter a name, account number and valid balance.");
    return;
  }

  saveProfileButton.disabled = true;
  showProfileMessage("Saving Profile 2...");

  const profileData = {
    display_name: name,
    balance: Number(balance),
    currency,
    account_number: accountNumber,
    account_type: "Current Account",
    account_status: "Pending Review",
    profile_key: "profile2",
    is_active: false
  };

  let result;

  if (profile2Id) {
    result = await supabase
      .from("vpb_profiles")
      .update(profileData)
      .eq("profile_key", "profile2")
      .select()
      .single();
  } else {
    result = await supabase
      .from("vpb_profiles")
      .insert(profileData)
      .select()
      .single();
  }

  saveProfileButton.disabled = false;

  if (result.error) {
    showProfileMessage("Save failed: " + result.error.message);
    return;
  }

  profile2Id = result.data.id;

  showProfileMessage("Profile 2 saved successfully.", true);
});

// DELETE PROFILE 2
deleteProfileButton.addEventListener("click", async function() {
  if (!confirm("Delete Profile 2 and its additional transactions? Dora's profile will remain untouched.")) {
    return;
  }

  deleteProfileButton.disabled = true;

  const { error } = await supabase
    .from("vpb_profiles")
    .delete()
    .eq("profile_key", "profile2");

  deleteProfileButton.disabled = false;

  if (error) {
    showProfileMessage("Delete failed: " + error.message);
    return;
  }

  profile2Id = null;

  document.getElementById("profileName").value = "";
  document.getElementById("profileBalance").value = "";
  document.getElementById("profileCurrency").value = "USD";
  document.getElementById("profileAccountNumber").value = "";

  extraTransactions.innerHTML = "";
  transactionCount = 0;

  showProfileMessage("Profile 2 and its additional transactions have been deleted.", true);
});


// ACTIVE PROFILE SELECTOR
activeProfile.addEventListener("change", async function() {
  const selectedProfile = activeProfile.value;

  activeProfile.disabled = true;
  activeProfileMessage.textContent = "Switching active profile...";

  const { error: deactivateError } = await supabase
    .from("vpb_profiles")
    .update({ is_active: false })
    .in("profile_key", ["profile1", "profile2"]);

  if (deactivateError) {
    activeProfileMessage.textContent =
      "Could not switch profile: " + deactivateError.message;
    activeProfile.disabled = false;
    return;
  }

  const { data, error } = await supabase
    .from("vpb_profiles")
    .update({ is_active: true })
    .eq("profile_key", selectedProfile)
    .select()
    .single();

  activeProfile.disabled = false;

  if (error) {
    activeProfileMessage.textContent =
      "Could not activate profile: " + error.message;
    return;
  }

  // SAVE ACTIVE PROFILE DETAILS FOR IMMEDIATE DISPLAY
  localStorage.setItem("vpbActiveProfile", JSON.stringify({
    profile_key: data.profile_key,
    display_name: data.display_name,
    balance: data.balance,
    currency: data.currency,
    account_number: data.account_number,
    account_type: data.account_type,
    account_status: data.account_status
  }));

  activeProfileMessage.textContent =
    `Currently selected: ${data.display_name} | ${data.currency} ${Number(data.balance).toFixed(2)} | Account: ${data.account_number}`;
});

// RESTORE ADMIN SESSION AFTER REFRESH
async function restoreAdminSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    document.getElementById("adminLogin").hidden = false;
    document.getElementById("adminDashboard").hidden = true;
    return;
  } 
  

  if (data.session.user.id !== ADMIN_ID) {
    await supabase.auth.signOut();
    document.getElementById("adminLogin").hidden = false;
    document.getElementById("adminDashboard").hidden = true;
    return;
  }

  document.getElementById("adminLogin").hidden = true;
  document.getElementById("adminDashboard").hidden = false;

  await loadProfiles();
  resetInactivityTimer();
}
restoreAdminSession();
// AUTOMATIC LOGOUT AFTER 15 MINUTES OF INACTIVITY
let inactivityTimer;

const INACTIVITY_LIMIT = 15 * 60 * 1000;

function resetInactivityTimer() {
  clearTimeout(inactivityTimer);

  inactivityTimer = setTimeout(async function() {
    await supabase.auth.signOut();

    document.getElementById("adminDashboard").hidden = true;
    document.getElementById("adminLogin").hidden = false;

    adminLoginForm.reset();
    loginMessage.textContent = "You were logged out due to inactivity.";
  }, INACTIVITY_LIMIT);
}

["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click"]
  .forEach(function(eventName) {
    document.addEventListener(eventName, function() {
      if (!document.getElementById("adminDashboard").hidden) {
        resetInactivityTimer();
      }
    });
  });
