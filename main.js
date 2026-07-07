/**
 * GramSwasthya UI Interaction Controller
 * Handles UI transitions, global navigation, Symptom Checker, My Health Card form, and Emergency SOS features.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const body = document.body;
  const stepMobile = document.getElementById('stepMobile');
  const stepOtp = document.getElementById('stepOtp');
  const mobileForm = document.getElementById('mobileForm');
  const otpForm = document.getElementById('otpForm');
  const phoneNumberInput = document.getElementById('phoneNumber');
  const displayPhone = document.getElementById('displayPhone');
  const btnEditPhone = document.getElementById('btnEditPhone');
  const otpDigits = document.querySelectorAll('.otp-digit');
  
  // Navigation elements
  const pageTitleEl = document.getElementById('pageTitle');
  const notificationBtn = document.getElementById('notificationBtn');
  const notificationDropdown = document.getElementById('notificationDropdown');

  // Debug Buttons
  const debugToggle = document.getElementById('debugToggle');
  const debugShowLogin = document.getElementById('debugShowLogin');
  const debugShowDashboard = document.getElementById('debugShowDashboard');

  /* ==========================================================================
     1. Global Multi-View Navigation System (SPA Tabs & Sub-pages)
     ========================================================================== */
  const sections = {
    dashboard: { section: document.getElementById('contentDashboard'), link: document.getElementById('navDashboard'), title: 'Dashboard' },
    healthcard: { section: document.getElementById('contentHealthCard'), link: document.getElementById('navHealthCard'), title: 'My Health Card' },
    reminders: { section: document.getElementById('contentReminders'), link: document.getElementById('navReminders'), title: 'Medical Reminders' },
    tips: { section: document.getElementById('contentTips'), link: document.getElementById('navTips'), title: 'Health Tips' },
    specialist: { section: document.getElementById('contentSpecialist'), link: document.getElementById('navSpecialist'), title: 'Specialist Connect' },
    symptomchecker: { section: document.getElementById('contentSymptomChecker'), link: null, title: 'Symptom Checker' },
    healthrecords: { section: document.getElementById('contentHealthRecords'), link: null, title: 'Health Records' },
    emergency: { section: document.getElementById('contentEmergency'), link: null, title: 'Emergency SOS' }
  };

  function showSection(key) {
    // Stop emergency alarms if leaving the emergency view
    if (key !== 'emergency') {
      cancelSosAlert();
    }

    // Hide all sections and remove active classes from sidebar links
    Object.keys(sections).forEach(k => {
      const item = sections[k];
      if (item.section) item.section.classList.remove('active');
      if (item.link) item.link.classList.remove('active');
    });

    // Show selected section
    const current = sections[key];
    if (current) {
      if (current.section) current.section.classList.add('active');
      if (current.link) current.link.classList.add('active');
      if (pageTitleEl) pageTitleEl.textContent = current.title;
    }

    // Load Emergency Medical Card dynamically if opening Emergency
    if (key === 'emergency') {
      loadEmergencyMedicalCard();
    }

    // Scroll content panel back to top
    const contentContainer = document.querySelector('.content-container');
    if (contentContainer) contentContainer.scrollTop = 0;
  }

  // Attach click listeners to official sidebar links
  Object.keys(sections).forEach(key => {
    const item = sections[key];
    if (item.link) {
      item.link.addEventListener('click', (e) => {
        e.preventDefault();
        showSection(key);
      });
    }
  });

  // Attach click listeners to visual inner button triggers in Dashboard widgets
  document.querySelectorAll('.view-section-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetNavId = btn.getAttribute('data-target');
      // Map to correct section key
      if (targetNavId === 'navHealthCard') showSection('healthcard');
      else if (targetNavId === 'navReminders') showSection('reminders');
      else if (targetNavId === 'navTips') showSection('tips');
      else if (targetNavId === 'navSpecialist') showSection('specialist');
    });
  });

  /* ==========================================================================
     2. Dashboard Four Large Action Cards & SOS Wiring
     ========================================================================== */
  const cardSymptomChecker = document.getElementById('cardSymptomChecker');
  const cardHealthGen = document.getElementById('cardHealthGen');
  const cardEmergencySos = document.getElementById('cardEmergencySos');
  const cardHealthRecordsBtn = document.getElementById('cardHealthRecordsBtn');
  const btnBackToDashboard = document.getElementById('btnBackToDashboard');
  const btnEmergencyBack = document.getElementById('btnEmergencyBack');

  if (cardSymptomChecker) {
    cardSymptomChecker.addEventListener('click', () => {
      showSection('symptomchecker');
    });
  }

  if (cardHealthGen) {
    cardHealthGen.addEventListener('click', () => {
      showSection('healthcard');
    });
  }

  if (cardHealthRecordsBtn) {
    cardHealthRecordsBtn.addEventListener('click', () => {
      showSection('healthrecords');
    });
  }

  if (btnBackToDashboard) {
    btnBackToDashboard.addEventListener('click', () => {
      showSection('dashboard');
    });
  }

  if (btnEmergencyBack) {
    btnEmergencyBack.addEventListener('click', () => {
      showSection('dashboard');
    });
  }

  // Route Emergency SOS Card to the new Emergency SOS Module view
  if (cardEmergencySos) {
    cardEmergencySos.addEventListener('click', (e) => {
      e.stopPropagation();
      showSection('emergency');
    });
  }

  /* ==========================================================================
     3. Conversational Symptom Checker Logic (Text/Voice Analysis)
     ========================================================================== */
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatWindow = document.getElementById('chatWindow');
  const btnVoiceInput = document.getElementById('btnVoiceInput');
  const voiceStatusIndicator = document.getElementById('voiceStatusIndicator');
  
  const analysisResultPanel = document.getElementById('analysisResultPanel');
  const symptomSummaryText = document.getElementById('symptomSummaryText');
  const recommendationText = document.getElementById('recommendationText');
  const severityBadge = document.getElementById('severityBadge');
  const btnReadAloud = document.getElementById('btnReadAloud');

  let activeRecommendationVoiceText = "";

  // Add a user text bubble
  function addUserMessage(text) {
    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble user';
    userBubble.innerHTML = `
      <div class="bubble-avatar">👤</div>
      <div class="bubble-content">
        <p>${text}</p>
      </div>
    `;
    chatWindow.appendChild(userBubble);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  // Add an assistant response bubble
  function addAssistantMessage(text, hindiText = '') {
    const assistantBubble = document.createElement('div');
    assistantBubble.className = 'chat-bubble assistant';
    assistantBubble.innerHTML = `
      <div class="bubble-avatar">🤖</div>
      <div class="bubble-content">
        <p>${text}</p>
        ${hindiText ? `<p class="hindi-translation">${hindiText}</p>` : ''}
      </div>
    `;
    chatWindow.appendChild(assistantBubble);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  // Symptom Analysis and Rules Engine
  function analyzeSymptoms(inputText) {
    const text = inputText.toLowerCase();
    
    // Define symptom keyword maps
    const highKeywords = ['chest pain', 'breathing', 'heart', 'unconscious', 'severe bleed', 'stroke', 'choking', 'सीने में दर्द', 'सांस', 'बेहोश'];
    const mediumKeywords = ['fever', 'cough', 'vomit', 'diarrhea', 'stomach', 'infection', 'sugar', 'blood pressure', 'burn', 'बुखार', 'खांसी', 'उल्टी', 'पेट दर्द'];
    const lowKeywords = ['headache', 'tired', 'fatigue', 'scratch', 'itch', 'cold', 'joint pain', 'सिर दर्द', 'थकान', 'खुजली', 'जुकाम', 'जोड़ों का दर्द'];

    let severity = "low";
    let summary = "";
    let action = "";
    let actionHindi = "";

    // Severity matching
    const hasHigh = highKeywords.some(kw => text.includes(kw));
    const hasMedium = mediumKeywords.some(kw => text.includes(kw));
    const hasLow = lowKeywords.some(kw => text.includes(kw));

    if (hasHigh) {
      severity = "high";
      summary = "Emergency concern regarding vital cardio-pulmonary systems.";
      action = "HIGH SEVERITY: Please visit the nearest District Hospital immediately, or click the Emergency SOS card to request an ambulance. Do not wait.";
      actionHindi = "गंभीर स्तर: कृपया तुरंत नजदीकी जिला अस्पताल जाएं, या एम्बुलेंस बुलाने के लिए इमरजेंसी एसओएस दबाएं। प्रतीक्षा न करें।";
    } else if (hasMedium || hasLow && hasMedium) {
      severity = "medium";
      summary = "Systemic symptoms reported. Requires attention to prevent worsening.";
      action = "MEDIUM SEVERITY: Please consult your village ASHA worker (Sunita Devi) or visit the local Gram Panchayat Health Clinic today.";
      actionHindi = "मध्यम स्तर: कृपया आज ही अपनी ग्राम आशा कार्यकर्ता (सुनीता देवी) से मिलें या स्थानीय पंचायत स्वास्थ्य क्लिनिक में डॉक्टर को दिखाएं।";
    } else {
      severity = "low";
      summary = "Mild, localized or self-limiting symptoms described.";
      action = "LOW SEVERITY: Rest, drink warm filtered water, and monitor. If your symptoms do not improve in 48 hours, consult a clinic.";
      actionHindi = "सामान्य स्तर: आराम करें, गुनगुना साफ पानी पिएं और ध्यान रखें। यदि 48 घंटों में सुधार न हो तो स्वास्थ्य केंद्र से संपर्क करें।";
    }

    // Custom overrides for specific user messages
    if (text.includes("fever") && text.includes("cough")) {
      summary = "Fever and cough symptoms detected.";
    } else if (text.includes("chest")) {
      summary = "Chest discomfort / breathing concerns detected.";
    } else if (text.includes("stomach")) {
      summary = "Abdominal / stomach symptoms detected.";
    } else if (text.includes("headache")) {
      summary = "Headache / general fatigue detected.";
    } else {
      summary = `Symptoms described: "${inputText.length > 50 ? inputText.slice(0, 47) + '...' : inputText}"`;
    }

    // Display in analysis result panel
    symptomSummaryText.textContent = summary;
    recommendationText.innerHTML = `<strong>${action}</strong><br><br>${actionHindi}`;
    
    // Style badge
    severityBadge.className = "severity-badge";
    severityBadge.classList.add(severity);
    severityBadge.textContent = `${severity} severity`;

    // Make panel visible
    analysisResultPanel.classList.remove('d-none');

    // Assistant chat response
    setTimeout(() => {
      addAssistantMessage(
        `I have completed your symptom check. Severity is analyzed as ${severity.toUpperCase()}. ${action}`,
        `मैंने आपकी जांच पूरी कर ली है। आपके लक्षण का स्तर ${severity === 'high' ? 'गंभीर' : severity === 'medium' ? 'मध्यम' : 'सामान्य'} है। ${actionHindi}`
      );
    }, 600);

    // Save speech recommendation text
    activeRecommendationVoiceText = `${severity === 'high' ? 'गंभीर स्तर।' : severity === 'medium' ? 'मध्यम स्तर।' : 'सामान्य स्तर।'} ${actionHindi} ${action}`;
  }

  // Handle Form text submission
  function handleChatSubmit() {
    const inputVal = chatInput.value.trim();
    if (!inputVal) return;

    addUserMessage(inputVal);
    chatInput.value = "";

    // Show typing status, then analyze
    setTimeout(() => {
      analyzeSymptoms(inputVal);
    }, 400);
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleChatSubmit();
    });
  }

  // Suggestion chips listeners
  document.querySelectorAll('.chip-btn').forEach(chip => {
    chip.addEventListener('click', () => {
      const symptomText = chip.getAttribute('data-symptom');
      if (symptomText) {
        addUserMessage(symptomText);
        setTimeout(() => {
          analyzeSymptoms(symptomText);
        }, 400);
      }
    });
  });

  /* ==========================================================================
     4. Speech Recognition (Voice Input Support)
     ========================================================================== */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'hi-IN'; // Defaults to Hindi voice capturing since target users are rural

    recognition.onstart = () => {
      btnVoiceInput.classList.add('listening');
      if (voiceStatusIndicator) {
        voiceStatusIndicator.style.display = 'block';
        voiceStatusIndicator.textContent = 'सुन रहे हैं... बोलिए (Listening... Speak now)';
      }
    };

    recognition.onend = () => {
      btnVoiceInput.classList.remove('listening');
      if (voiceStatusIndicator) {
        voiceStatusIndicator.style.display = 'none';
      }
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (chatInput) {
        chatInput.value = transcript;
        handleChatSubmit();
      }
    };

    recognition.onerror = (e) => {
      console.error(e);
      btnVoiceInput.classList.remove('listening');
      if (voiceStatusIndicator) voiceStatusIndicator.style.display = 'none';
      alert("Voice input could not be captured. Please check microphone permissions or type instead.");
    };

    btnVoiceInput.addEventListener('click', () => {
      if (btnVoiceInput.classList.contains('listening')) {
        recognition.stop();
      } else {
        recognition.start();
      }
    });
  } else {
    if (btnVoiceInput) {
      btnVoiceInput.style.opacity = '0.5';
      btnVoiceInput.addEventListener('click', () => {
        alert("Speech-to-text is not supported in this browser. Please type your symptoms.");
      });
    }
  }

  /* ==========================================================================
     5. Speech Synthesis (Listen Out Loud)
     ========================================================================== */
  if (btnReadAloud) {
    btnReadAloud.addEventListener('click', () => {
      if (!activeRecommendationVoiceText) {
        alert("Please describe a symptom first to listen to recommendations.");
        return;
      }

      // Stop current speech
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        btnReadAloud.querySelector('span:last-child').textContent = "Listen to recommendation (सुनिए)";
        return;
      }

      const utterance = new SpeechSynthesisUtterance(activeRecommendationVoiceText);
      const voices = window.speechSynthesis.getVoices();
      
      utterance.lang = 'hi-IN';
      const hiVoice = voices.find(v => v.lang.includes('hi') || v.lang.includes('IN'));
      if (hiVoice) {
        utterance.voice = hiVoice;
      }

      utterance.onstart = () => {
        btnReadAloud.querySelector('span:last-child').textContent = "🔊 Speaking... Click to Stop";
      };

      utterance.onend = () => {
        btnReadAloud.querySelector('span:last-child').textContent = "Listen to recommendation (सुनिए)";
      };

      utterance.onerror = () => {
        btnReadAloud.querySelector('span:last-child').textContent = "Listen to recommendation (सुनिए)";
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  /* ==========================================================================
     6. My Health Card State Management & Live Generation
     ========================================================================== */
  const healthCardForm = document.getElementById('healthCardForm');
  
  // Form Inputs
  const pName = document.getElementById('pName');
  const pAge = document.getElementById('pAge');
  const pGender = document.getElementById('pGender');
  const pBlood = document.getElementById('pBlood');
  const pAbha = document.getElementById('pAbha');
  const pPhone = document.getElementById('pPhone');
  const pAsha = document.getElementById('pAsha');
  const pAllergies = document.getElementById('pAllergies');
  const pDiseases = document.getElementById('pDiseases');
  const pEmergencyName = document.getElementById('pEmergencyName');
  const pEmergencyPhone = document.getElementById('pEmergencyPhone');
  const pAddress = document.getElementById('pAddress');

  // Preview elements
  const cardFrontAvatar = document.getElementById('cardFrontAvatar');
  const cardFrontBlood = document.getElementById('cardFrontBlood');
  const cardFrontName = document.getElementById('cardFrontName');
  const cardFrontAbha = document.getElementById('cardFrontAbha');
  const cardFrontAgeGen = document.getElementById('cardFrontAgeGen');
  const cardFrontDist = document.getElementById('cardFrontDist');
  const cardFrontQr = document.getElementById('cardFrontQr');

  const cardBackAllergies = document.getElementById('cardBackAllergies');
  const cardBackDiseases = document.getElementById('cardBackDiseases');
  const cardBackEmergency = document.getElementById('cardBackEmergency');
  const cardBackAddress = document.getElementById('cardBackAddress');
  const cardBackPhone = document.getElementById('cardBackPhone');
  const cardBackAsha = document.getElementById('cardBackAsha');

  const btnPrintCard = document.getElementById('btnPrintCard');
  const btnDownloadCard = document.getElementById('btnDownloadCard');

  // Initial Mock Data for Health Card
  const defaultHealthData = {
    name: "Ramesh Kumar",
    age: "62",
    gender: "Male",
    blood: "O+",
    abha: "91-8204-5820-9024",
    phone: "9988776655",
    asha: "Sunita Devi",
    allergies: "Penicillin, Pollen",
    diseases: "Diabetes, Hypertension",
    emergencyName: "Vijay Kumar (Son)",
    emergencyPhone: "9876543210",
    address: "Village Rampur, Block Soraon, Prayagraj, Uttar Pradesh"
  };

  function loadHealthCardData() {
    let saved = localStorage.getItem('gramswasthya_health_pass');
    let data = saved ? JSON.parse(saved) : defaultHealthData;

    // Pre-fill form fields
    if (pName) pName.value = data.name;
    if (pAge) pAge.value = data.age;
    if (pGender) pGender.value = data.gender;
    if (pBlood) pBlood.value = data.blood;
    if (pAbha) pAbha.value = data.abha;
    if (pPhone) pPhone.value = data.phone;
    if (pAsha) pAsha.value = data.asha;
    if (pAllergies) pAllergies.value = data.allergies;
    if (pDiseases) pDiseases.value = data.diseases;
    if (pEmergencyName) pEmergencyName.value = data.emergencyName;
    if (pEmergencyPhone) pEmergencyPhone.value = data.emergencyPhone;
    if (pAddress) pAddress.value = data.address;

    updateDigitalCardPreview(data);
  }

  function updateDigitalCardPreview(data) {
    // Front View updates
    if (cardFrontName) cardFrontName.textContent = data.name;
    if (cardFrontBlood) cardFrontBlood.textContent = data.blood;
    if (cardFrontAbha) cardFrontAbha.textContent = data.abha;
    if (cardFrontAgeGen) cardFrontAgeGen.textContent = `${data.age} / ${data.gender}`;
    
    // Extract district/state from address for front pass
    let addressWords = data.address.split(',');
    let districtState = "Prayagraj, UP";
    if (addressWords.length >= 2) {
      districtState = `${addressWords[addressWords.length - 2].trim()}, ${addressWords[addressWords.length - 1].trim()}`;
    }
    if (cardFrontDist) cardFrontDist.textContent = districtState;

    // Set Avatar Fallback (initials)
    let initials = data.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    if (cardFrontAvatar) cardFrontAvatar.textContent = initials;

    // Re-generate QR Code URL
    if (cardFrontQr) {
      const qrDataString = `ID: GS-${data.abha.replace(/-/g, '')} | Name: ${data.name} | Blood: ${data.blood} | Emergency Contact: ${data.emergencyName} (${data.emergencyPhone})`;
      cardFrontQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrDataString)}`;
    }

    // Back View updates
    if (cardBackAllergies) cardBackAllergies.textContent = data.allergies;
    if (cardBackDiseases) cardBackDiseases.textContent = data.diseases;
    if (cardBackEmergency) cardBackEmergency.textContent = `${data.emergencyName} - +91 ${data.emergencyPhone}`;
    if (cardBackAddress) cardBackAddress.textContent = data.address;
    if (cardBackPhone) cardBackPhone.textContent = `+91 ${data.phone}`;
    if (cardBackAsha) cardBackAsha.textContent = `${data.asha} (ASHA Worker)`;
  }

  // Handle Health Card Save
  if (healthCardForm) {
    healthCardForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const updatedData = {
        name: pName.value.trim(),
        age: pAge.value.trim(),
        gender: pGender.value,
        blood: pBlood.value,
        abha: pAbha.value.trim(),
        phone: pPhone.value.trim(),
        asha: pAsha.value.trim(),
        allergies: pAllergies.value.trim(),
        diseases: pDiseases.value.trim(),
        emergencyName: pEmergencyName.value.trim(),
        emergencyPhone: pEmergencyPhone.value.trim(),
        address: pAddress.value.trim()
      };

      localStorage.setItem('gramswasthya_health_pass', JSON.stringify(updatedData));
      updateDigitalCardPreview(updatedData);

      // Sync user profile name in the header dynamically
      const headerProfileName = document.querySelector('.profile-name');
      const headerProfileRole = document.querySelector('.profile-role');
      if (headerProfileName) headerProfileName.textContent = updatedData.name;
      if (headerProfileRole) headerProfileRole.textContent = `Patient (Age: ${updatedData.age})`;
      const headerAvatar = document.querySelector('.avatar-fallback');
      if (headerAvatar) {
        let initials = updatedData.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        headerAvatar.textContent = initials;
      }

      alert("GramSwasthya Digital Health Card updated successfully!");
    });
  }

  // Action buttons
  if (btnPrintCard) {
    btnPrintCard.addEventListener('click', () => {
      window.print();
    });
  }

  if (btnDownloadCard) {
    btnDownloadCard.addEventListener('click', () => {
      alert("Generating digital PDF health pass. Check downloads in a second!");
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent("GramSwasthya Digital Health Card Details:\n" + localStorage.getItem('gramswasthya_health_pass')));
      element.setAttribute('download', "GramSwasthya_Card.txt");
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    });
  }

  if (pAbha) {
    pAbha.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '').slice(0, 14);
      let formatted = "";
      for (let i = 0; i < val.length; i++) {
        if (i === 2 || i === 6 || i === 10) {
          formatted += "-";
        }
        formatted += val[i];
      }
      e.target.value = formatted;
    });
  }

  /* ==========================================================================
     7. Health Records Timeline & Document Uploader
     ========================================================================== */
  const recordUploadForm = document.getElementById('recordUploadForm');
  const recTitle = document.getElementById('recTitle');
  const recType = document.getElementById('recType');
  const recDate = document.getElementById('recDate');
  const recDoctor = document.getElementById('recDoctor');
  const recFile = document.getElementById('recFile');
  const fileCustomLabel = document.getElementById('fileCustomLabel');
  
  const recordsTimeline = document.getElementById('recordsTimeline');
  const timelineCount = document.getElementById('timelineCount');

  // Pre-fill date field to today
  if (recDate) {
    const todayStr = new Date().toISOString().split('T')[0];
    recDate.value = todayStr;
  }

  // Handle uploader file name updates
  if (recFile && fileCustomLabel) {
    recFile.addEventListener('change', (e) => {
      const fileName = e.target.files[0] ? e.target.files[0].name : "Choose prescription image or PDF";
      fileCustomLabel.textContent = `📁 File: ${fileName}`;
    });
  }

  // Initial health record timelines data
  const defaultRecords = [
    {
      id: "rec-1",
      title: "Dr. Alok Verma Cardiology Prescription",
      type: "prescription",
      date: "2026-06-15",
      doctor: "Dr. Alok Verma",
      fileName: "cardio_prescription_verma.pdf"
    },
    {
      id: "rec-2",
      title: "Blood Examination & Sugar Report",
      type: "report",
      date: "2026-05-20",
      doctor: "Prayagraj Diagnostic Lab",
      fileName: "blood_report_sugar.pdf"
    },
    {
      id: "rec-3",
      title: "ASHA Health Camp Basic Screening Pass",
      type: "certificate",
      date: "2026-04-02",
      doctor: "Soraon Village PHC (ASHA Worker Assisted)",
      fileName: "asha_screening_pass.png"
    }
  ];

  function getRecords() {
    let saved = localStorage.getItem('gramswasthya_records_history');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('gramswasthya_records_history', JSON.stringify(defaultRecords));
    return defaultRecords;
  }

  function renderTimeline() {
    const list = getRecords();
    list.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (timelineCount) {
      timelineCount.textContent = `${list.length} Document${list.length !== 1 ? 's' : ''} Found`;
    }

    if (!recordsTimeline) return;

    if (list.length === 0) {
      recordsTimeline.innerHTML = `
        <div class="empty-state-card" style="max-width: 100%; margin-top: 0;">
          <span class="empty-icon">📁</span>
          <h3>No records uploaded yet</h3>
          <p>Please use the form above to add your first medical prescription or clinic report.</p>
        </div>
      `;
      return;
    }

    recordsTimeline.innerHTML = "";

    list.forEach(rec => {
      const dateObj = new Date(rec.date);
      const formattedDate = dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      let typeLabel = "Prescription";
      let typeIcon = "💊";
      if (rec.type === 'report') {
        typeLabel = "Medical Report";
        typeIcon = "🔬";
      } else if (rec.type === 'certificate') {
        typeLabel = "Health Certificate";
        typeIcon = "🪪";
      }

      const timelineItem = document.createElement('div');
      timelineItem.className = `timeline-item ${rec.type}`;
      timelineItem.innerHTML = `
        <div class="timeline-marker"></div>
        <div class="timeline-content-card">
          <div class="timeline-card-left">
            <div class="timeline-card-icon">${typeIcon}</div>
            <div class="timeline-card-details">
              <h4>${rec.title}</h4>
              <div class="timeline-meta-row">
                <span class="timeline-date-tag">📅 ${formattedDate}</span>
                <span class="timeline-tag-badge">${typeLabel}</span>
                <span class="timeline-doctor-text">📍 ${rec.doctor}</span>
              </div>
            </div>
          </div>
          <div class="timeline-card-right">
            <button class="btn btn-outline btn-sm btn-download-rec" data-name="${rec.fileName}">Download</button>
          </div>
        </div>
      `;
      recordsTimeline.appendChild(timelineItem);
    });

    document.querySelectorAll('.btn-download-rec').forEach(btn => {
      btn.addEventListener('click', () => {
        const fname = btn.getAttribute('data-name');
        alert(`Downloading file: ${fname} (Simulated download)`);
      });
    });
  }

  // Upload record submission
  if (recordUploadForm) {
    recordUploadForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const chosenFile = recFile.files[0];
      const titleVal = recTitle.value.trim();
      const typeVal = recType.value;
      const dateVal = recDate.value;
      const docVal = recDoctor.value.trim();

      const newRecordObj = {
        id: "rec-" + Date.now(),
        title: titleVal,
        type: typeVal,
        date: dateVal,
        doctor: docVal,
        fileName: chosenFile ? chosenFile.name : "uploaded_document.pdf"
      };

      const list = getRecords();
      list.push(newRecordObj);
      localStorage.setItem('gramswasthya_records_history', JSON.stringify(list));

      recordUploadForm.reset();
      if (fileCustomLabel) fileCustomLabel.textContent = "📁 Choose prescription image or PDF";
      if (recDate) {
        const todayStr = new Date().toISOString().split('T')[0];
        recDate.value = todayStr;
      }

      renderTimeline();
      alert(`"${titleVal}" has been uploaded and added to your Health history timeline successfully!`);
    });
  }

  /* ==========================================================================
     8. Emergency SOS Module Controller (Siren, GPS, Medical card)
     ========================================================================== */
  const btnSosTrigger = document.getElementById('btnSosTrigger');
  const btnCancelActiveSos = document.getElementById('btnCancelActiveSos');
  const sosActiveBanner = document.getElementById('sosActiveBanner');
  const sosStatusLabel = document.getElementById('sosStatusLabel');
  const sosCountdown = document.getElementById('sosCountdown');
  
  const dotAsha = document.getElementById('dotAsha');
  const dotPrimary = document.getElementById('dotPrimary');
  const lblAsha = document.getElementById('lblAsha');
  const lblPrimary = document.getElementById('lblPrimary');
  const notifyBadge = document.getElementById('notifyBadge');

  const btnShareLocation = document.getElementById('btnShareLocation');
  const locStatus = document.getElementById('locStatus');
  const locCoords = document.getElementById('locCoords');
  const gpsBadge = document.getElementById('gpsBadge');

  // Emergency Medical Card fields
  const emCardName = document.getElementById('emCardName');
  const emCardAgeGen = document.getElementById('emCardAgeGen');
  const emCardBlood = document.getElementById('emCardBlood');
  const emCardAllergies = document.getElementById('emCardAllergies');
  const emCardDiseases = document.getElementById('emCardDiseases');
  const emCardAbha = document.getElementById('emCardAbha');
  const emCardAsha = document.getElementById('emCardAsha');
  const emCardAddress = document.getElementById('emCardAddress');

  let sosTimer = null;
  let sosSecondsLeft = 5;
  
  // Siren audio generation using HTML5 Web Audio API
  let sirenOscillator = null;
  let sirenContext = null;
  let sirenInterval = null;
  
  function startSiren() {
    stopSiren();
    
    try {
      sirenContext = new (window.AudioContext || window.webkitAudioContext)();
      sirenOscillator = sirenContext.createOscillator();
      sirenOscillator.type = 'sawtooth';
      
      const gainNode = sirenContext.createGain();
      gainNode.gain.setValueAtTime(0.25, sirenContext.currentTime);
      
      sirenOscillator.connect(gainNode);
      gainNode.connect(sirenContext.destination);
      sirenOscillator.start();
      
      // Modulate frequency pitch (450Hz - 900Hz)
      let pitchDirection = 1;
      let frequency = 500;
      sirenInterval = setInterval(() => {
        if (!sirenOscillator) return;
        frequency += pitchDirection * 40;
        if (frequency >= 900) pitchDirection = -1;
        if (frequency <= 450) pitchDirection = 1;
        sirenOscillator.frequency.setValueAtTime(frequency, sirenContext.currentTime);
      }, 50);
    } catch(e) {
      console.warn("AudioContext not supported or blocked: ", e);
    }
  }
  
  function stopSiren() {
    if (sirenInterval) {
      clearInterval(sirenInterval);
      sirenInterval = null;
    }
    if (sirenOscillator) {
      try {
        sirenOscillator.stop();
      } catch(e) {}
      sirenOscillator = null;
    }
    if (sirenContext) {
      try {
        sirenContext.close();
      } catch(e) {}
      sirenContext = null;
    }
  }

  function triggerSosAlert() {
    if (sosTimer) return; // Already running

    // Show alert banner
    if (sosActiveBanner) sosActiveBanner.classList.remove('d-none');
    if (sosStatusLabel) {
      sosStatusLabel.textContent = "SOS ACTIVE • Emergency Broadcast Sent...";
      sosStatusLabel.style.color = "var(--danger)";
    }

    // Reset status tags to ready/sending
    if (dotAsha) dotAsha.className = "contact-dot ready";
    if (dotPrimary) dotPrimary.className = "contact-dot ready";
    if (lblAsha) {
      lblAsha.textContent = "Alerting...";
      lblAsha.className = "status-label sending";
    }
    if (lblPrimary) {
      lblPrimary.textContent = "Alerting...";
      lblPrimary.className = "status-label sending";
    }
    if (notifyBadge) {
      notifyBadge.textContent = "Broadcasting...";
      notifyBadge.className = "badge badge-warning";
    }

    sosSecondsLeft = 5;
    if (sosCountdown) sosCountdown.textContent = sosSecondsLeft;

    // Play physical sound siren alert
    startSiren();

    sosTimer = setInterval(() => {
      sosSecondsLeft--;
      if (sosCountdown) sosCountdown.textContent = sosSecondsLeft;

      if (sosSecondsLeft <= 0) {
        clearInterval(sosTimer);
        sosTimer = null;

        // Alarm successfully dispatched
        if (sosStatusLabel) {
          sosStatusLabel.textContent = "EMERGENCY NOTIFICATION SENT • Dispatch Active";
          sosStatusLabel.style.color = "var(--success)";
        }
        if (sosActiveBanner) sosActiveBanner.classList.add('d-none');

        if (dotAsha) dotAsha.className = "contact-dot active";
        if (dotPrimary) dotPrimary.className = "contact-dot active";
        if (lblAsha) {
          lblAsha.textContent = "NOTIFIED (SMS)";
          lblAsha.className = "status-label sent";
        }
        if (lblPrimary) {
          lblPrimary.textContent = "NOTIFIED (SMS)";
          lblPrimary.className = "status-label sent";
        }
        if (notifyBadge) {
          notifyBadge.textContent = "Alerts Sent";
          notifyBadge.className = "badge badge-success";
        }

        stopSiren();
        alert("EMERGENCY COMPLETED!\nASHA health worker and your family contact (Vijay Kumar) have been notified of your exact GPS position.\n\nLocal Primary Health Jeep has been dispatched.");
      }
    }, 1000);
  }

  function cancelSosAlert() {
    if (sosTimer) {
      clearInterval(sosTimer);
      sosTimer = null;
    }
    stopSiren();
    if (sosActiveBanner) sosActiveBanner.classList.add('d-none');
    if (sosStatusLabel) {
      sosStatusLabel.textContent = "System Ready • Click once in emergency";
      sosStatusLabel.style.color = "var(--slate-600)";
    }

    if (dotAsha) dotAsha.className = "contact-dot";
    if (dotPrimary) dotPrimary.className = "contact-dot";
    if (lblAsha) {
      lblAsha.textContent = "Waiting...";
      lblAsha.className = "status-label";
    }
    if (lblPrimary) {
      lblPrimary.textContent = "Waiting...";
      lblPrimary.className = "status-label";
    }
    if (notifyBadge) {
      notifyBadge.textContent = "Ready";
      notifyBadge.className = "badge badge-warning";
    }
  }

  // Refresh GPS Location mock
  function refreshGpsLocation() {
    if (!locStatus || !gpsBadge || !locCoords) return;

    locStatus.textContent = "Acquiring satellites...";
    gpsBadge.textContent = "Acquiring...";
    gpsBadge.className = "badge badge-warning";
    
    setTimeout(() => {
      const lat = (25.5684 + (Math.random() - 0.5) * 0.002).toFixed(5);
      const lng = (81.8462 + (Math.random() - 0.5) * 0.002).toFixed(5);
      locCoords.textContent = `${lat}° N, ${lng}° E`;
      locStatus.textContent = "GPS Position Shared (accuracy ±4m)";
      gpsBadge.textContent = "Sharing Active";
      gpsBadge.className = "badge badge-success";
    }, 1000);
  }

  // Bind Emergency SOS clicks
  if (btnSosTrigger) {
    btnSosTrigger.addEventListener('click', () => {
      triggerSosAlert();
    });
  }

  if (btnCancelActiveSos) {
    btnCancelActiveSos.addEventListener('click', () => {
      cancelSosAlert();
    });
  }

  if (btnShareLocation) {
    btnShareLocation.addEventListener('click', () => {
      refreshGpsLocation();
    });
  }

  // Extract variables dynamically from Health Card localStorage values to fill emergency medical pass
  function loadEmergencyMedicalCard() {
    const saved = localStorage.getItem('gramswasthya_health_pass');
    const data = saved ? JSON.parse(saved) : defaultHealthData;

    if (emCardName) emCardName.textContent = data.name;
    if (emCardAgeGen) emCardAgeGen.textContent = `Age: ${data.age} / ${data.gender}`;
    if (emCardBlood) emCardBlood.textContent = `${data.blood} Positive`;
    if (emCardAllergies) emCardAllergies.textContent = data.allergies;
    if (emCardDiseases) emCardDiseases.textContent = data.diseases;
    if (emCardAbha) emCardAbha.textContent = data.abha;
    if (emCardAsha) emCardAsha.textContent = `${data.asha} (ASHA worker)`;
    if (emCardAddress) emCardAddress.textContent = data.address;
  }

  /* ==========================================================================
     9. Login Card & OTP Transitions (Existing Flow)
     ========================================================================== */

  // Submit Mobile -> Go to OTP Step
  if (mobileForm) {
    mobileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const phoneVal = phoneNumberInput.value.trim();
      if (phoneVal.length === 10) {
        displayPhone.textContent = `+91 ${phoneVal.slice(0, 5)} ${phoneVal.slice(5)}`;
        
        stepMobile.classList.remove('active');
        setTimeout(() => {
          stepMobile.style.display = 'none';
          stepOtp.style.display = 'block';
          setTimeout(() => {
            stepOtp.classList.add('active');
            if (otpDigits[0]) otpDigits[0].focus();
          }, 50);
        }, 200);

        startOtpTimer();
      }
    });
  }

  // Edit Phone (Go back to Mobile step)
  if (btnEditPhone) {
    btnEditPhone.addEventListener('click', () => {
      stepOtp.classList.remove('active');
      setTimeout(() => {
        stepOtp.style.display = 'none';
        stepMobile.style.display = 'block';
        setTimeout(() => {
          stepMobile.classList.add('active');
          phoneNumberInput.focus();
        }, 50);
      }, 200);
      resetOtpTimer();
    });
  }

  // Submit OTP -> Go to Dashboard Layout
  if (otpForm) {
    otpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let otpCode = '';
      otpDigits.forEach(input => otpCode += input.value);

      if (otpCode.length === 6) {
        body.classList.replace('state-login', 'state-dashboard');
        showSection('dashboard');
        updateActiveDebugBtn();
      }
    });
  }

  // OTP Digit Autoshift / Focus formatting
  otpDigits.forEach((digitInput, index) => {
    digitInput.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        if (digitInput.value === '') {
          if (index > 0) {
            otpDigits[index - 1].focus();
            otpDigits[index - 1].value = '';
          }
        } else {
          digitInput.value = '';
        }
        e.preventDefault();
      } else if (e.key >= '0' && e.key <= '9') {
        digitInput.value = e.key;
        if (index < otpDigits.length - 1) {
          otpDigits[index + 1].focus();
        }
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        if (index > 0) otpDigits[index - 1].focus();
      } else if (e.key === 'ArrowRight') {
        if (index < otpDigits.length - 1) otpDigits[index + 1].focus();
      }
    });

    digitInput.addEventListener('paste', (e) => {
      const pasteData = (e.clipboardData || window.clipboardData).getData('text');
      const numericData = pasteData.replace(/\D/g, '').slice(0, 6);
      
      if (numericData) {
        for (let i = 0; i < numericData.length; i++) {
          if (otpDigits[i]) {
            otpDigits[i].value = numericData[i];
          }
        }
        const focusIndex = Math.min(numericData.length, otpDigits.length - 1);
        otpDigits[focusIndex].focus();
        e.preventDefault();
      }
    });
  });

  // OTP Timer countdown
  let timerInterval;
  function startOtpTimer() {
    resetOtpTimer();
    const timerSpan = document.getElementById('otpTimer');
    const resendBtn = document.getElementById('btnResendOtp');
    let timeLeft = 59;

    if (resendBtn) resendBtn.classList.add('d-none');
    if (timerSpan) timerSpan.parentElement.classList.remove('d-none');

    timerInterval = setInterval(() => {
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        if (timerSpan) timerSpan.parentElement.classList.add('d-none');
        if (resendBtn) resendBtn.classList.remove('d-none');
      } else {
        const secs = timeLeft < 10 ? `0${timeLeft}` : timeLeft;
        if (timerSpan) timerSpan.textContent = `00:${secs}`;
        timeLeft--;
      }
    }, 1000);
  }

  function resetOtpTimer() {
    if (timerInterval) clearInterval(timerInterval);
  }

  /* ==========================================================================
     9. Notifications Drawer Toggle
     ========================================================================== */
  if (notificationBtn && notificationDropdown) {
    notificationBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationDropdown.classList.toggle('active');
    });

    document.addEventListener('click', () => {
      notificationDropdown.classList.remove('active');
    });

    notificationDropdown.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  /* ==========================================================================
     10. Developer Preview Debug State Helper
     ========================================================================== */
  function updateActiveDebugBtn() {
    if (body.classList.contains('state-login')) {
      debugShowLogin.classList.add('active');
      debugShowDashboard.classList.remove('active');
    } else {
      debugShowDashboard.classList.add('active');
      debugShowLogin.classList.remove('active');
    }
  }

  if (debugShowLogin && debugShowDashboard) {
    debugShowLogin.addEventListener('click', () => {
      body.classList.replace('state-dashboard', 'state-login');
      updateActiveDebugBtn();
      resetOtpTimer();
    });

    debugShowDashboard.addEventListener('click', () => {
      body.classList.replace('state-login', 'state-dashboard');
      showSection('dashboard');
      updateActiveDebugBtn();
    });
  }

  /* ==========================================================================
     11. Initialize States & Records on Load
     ========================================================================== */
  loadHealthCardData();
  renderTimeline();
});
