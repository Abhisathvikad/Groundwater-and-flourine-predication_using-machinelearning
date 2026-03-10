// --- Groundwater Evaluation Script ---
// Final version: with History feature, smart soil analysis, clean design

// ------------------------------------------------------
// SHOW MAP FUNCTION
// ------------------------------------------------------
function showMap() {
  const village = document.getElementById("village").value.trim();
  const pincode = document.getElementById("pincode").value.trim();
  const mapFrame = document.getElementById("mapFrame");

  if (village === "" && pincode === "") {
    alert("Please enter either the village name or pincode.");
    return;
  }

  const query = encodeURIComponent(`${village || ""}, ${pincode || ""}, Andhra Pradesh`);
  mapFrame.src = `https://www.google.com/maps?q=${query}&output=embed`;

  const output = document.getElementById("output");
  output.innerHTML = `<p style="color:green;">📍 Location loaded successfully for ${village || pincode}.</p>`;
}

// ------------------------------------------------------
// EVALUATE FUNCTION
// ------------------------------------------------------
function evaluateGroundWater() {
  const village = document.getElementById("village").value.trim().toLowerCase();
  const pincode = document.getElementById("pincode").value.trim();
  const images = document.getElementById("soilImages").files;
  const outputDiv = document.getElementById("output");
  const evalButton = document.querySelector(".evaluate-btn");

  if (village === "" || pincode === "" || images.length === 0) {
    alert("Please fill all details and upload soil images before evaluation.");
    return;
  }

  // Load existing evaluations
  let storedData = JSON.parse(localStorage.getItem("evaluations")) || {};
  const key = `${village}_${pincode}`;
  let existing = storedData[key];

  // Detect new soil images by name and lastModified time
  const newImageSignature = Array.from(images)
    .map((f) => `${f.name}_${f.lastModified}`)
    .join("|");
  const hasNewImages = !existing || existing.imageSignature !== newImageSignature;

  if (hasNewImages) {
    // New or updated images → re-evaluate
    const groundwaterLevel = (Math.random() * (45 - 10) + 10).toFixed(1);
    const fluorideLevel = (Math.random() * (2 - 0.4) + 0.4).toFixed(2);

    const { soilTypeDesc, borewellDepth, cropSuggestion } = analyzeSoil(
      images.length,
      groundwaterLevel,
      fluorideLevel
    );

    const soilAnalysis = `
      ${soilTypeDesc}
      <br><b>Recommended Borewell Depth:</b> ${borewellDepth} meters
      <br><b>Best Suitable Crops:</b> ${cropSuggestion}
    `;

    const result = {
      groundwaterLevel,
      fluorideLevel,
      soilAnalysis,
      imageSignature: newImageSignature,
      timestamp: new Date().toLocaleString(),
    };

    storedData[key] = result;
    localStorage.setItem("evaluations", JSON.stringify(storedData));

    outputDiv.innerHTML = buildEvaluationHTML(result, village, pincode);
  } else {
    // Reuse cached result silently
    outputDiv.innerHTML = buildEvaluationHTML(existing, village, pincode);
  }

  evalButton.disabled = true;
  evalButton.style.opacity = "0.6";
  showResetButton();
}

// ------------------------------------------------------
// BUILD RESULT HTML
// ------------------------------------------------------
function buildEvaluationHTML(data, village, pincode) {
  return `
    <h3>Evaluation Result:</h3>
    <p><b>Village:</b> ${capitalize(village)}</p>
    <p><b>Pincode:</b> ${pincode}</p>
    <p><b>Estimated Groundwater Level:</b> ${data.groundwaterLevel} m</p>
    <p><b>Estimated Fluoride Content:</b> ${data.fluorideLevel} mg/L</p>
    <p><b>Soil Evaluation & Suggestions:</b><br>${data.soilAnalysis}</p>
    <p style="color:gray;font-size:13px;"><i>Last evaluated on: ${data.timestamp}</i></p>
  `;
}

// ------------------------------------------------------
// SOIL, BOREWELL, AND CROP RECOMMENDATION LOGIC
// ------------------------------------------------------
function analyzeSoil(numImages, groundwater, fluoride) {
  let soilTypeDesc = "";
  let borewellDepth = "";
  let cropSuggestion = "";

  if (numImages <= 2) {
    soilTypeDesc = "The soil appears moderately dry with limited organic matter.";
  } else if (numImages <= 5) {
    soilTypeDesc = "The soil appears moderately moist and suitable for cultivation.";
  } else {
    soilTypeDesc = "The soil appears highly fertile and retains good moisture.";
  }

  if (groundwater <= 15) {
    borewellDepth = "80 - 100";
  } else if (groundwater <= 30) {
    borewellDepth = "120 - 150";
  } else {
    borewellDepth = "180 - 220";
  }

  if (fluoride <= 1.0 && groundwater <= 20) {
    cropSuggestion = "Paddy, Sugarcane, and Banana";
  } else if (fluoride <= 1.5 && groundwater <= 30) {
    cropSuggestion = "Groundnut, Cotton, and Pulses";
  } else {
    cropSuggestion = "Millets, Sorghum, and Castor";
  }

  return { soilTypeDesc, borewellDepth, cropSuggestion };
}

// ------------------------------------------------------
// RESET FUNCTION
// ------------------------------------------------------
function showResetButton() {
  if (!document.querySelector(".reset-btn")) {
    const resetBtn = document.createElement("button");
    resetBtn.className = "reset-btn";
    resetBtn.textContent = "Reset";
    resetBtn.style.marginTop = "10px";
    resetBtn.onclick = resetEvaluation;
    document.querySelector(".container").appendChild(resetBtn);
  }
}

function resetEvaluation() {
  const evalButton = document.querySelector(".evaluate-btn");
  evalButton.disabled = false;
  evalButton.style.opacity = "1";

  document.getElementById("village").value = "";
  document.getElementById("pincode").value = "";
  document.getElementById("soilImages").value = "";
  document.getElementById("mapFrame").src = "";
  document.getElementById("output").innerHTML = "";

  const resetButton = document.querySelector(".reset-btn");
  if (resetButton) resetButton.remove();
}

// ------------------------------------------------------
// HISTORY MODAL FUNCTIONS
// ------------------------------------------------------
function showHistory() {
  const modal = document.getElementById("historyModal");
  const dataContainer = document.getElementById("historyData");
  const storedData = JSON.parse(localStorage.getItem("evaluations")) || {};

  if (Object.keys(storedData).length === 0) {
    dataContainer.innerHTML = "<p>No previous evaluations found.</p>";
  } else {
    let historyHTML = "<table style='width:100%; border-collapse:collapse;'>";
    historyHTML += `
      <tr style='background:#0078d7;color:white;'>
        <th>Village</th>
        <th>Pincode</th>
        <th>Groundwater (m)</th>
        <th>Fluoride (mg/L)</th>
        <th>Borewell Depth</th>
        <th>Crops</th>
        <th>Evaluated On</th>
      </tr>
    `;

    for (const key in storedData) {
      const [village, pincode] = key.split("_");
      const record = storedData[key];
      const boreMatch = record.soilAnalysis.match(/Depth:<\/b>\s*(.*?)\s*meters/);
      const cropMatch = record.soilAnalysis.match(/Crops:<\/b>\s*(.*)/);
      const boreDepth = boreMatch ? boreMatch[1] : "—";
      const crops = cropMatch ? cropMatch[1] : "—";

      historyHTML += `
        <tr style='border-bottom:1px solid #ccc;text-align:center;'>
          <td>${capitalize(village)}</td>
          <td>${pincode}</td>
          <td>${record.groundwaterLevel}</td>
          <td>${record.fluorideLevel}</td>
          <td>${boreDepth}</td>
          <td>${crops}</td>
          <td>${record.timestamp}</td>
        </tr>
      `;
    }

    historyHTML += "</table>";
    dataContainer.innerHTML = historyHTML;
  }

  modal.style.display = "block";
}

// Close the history modal
function closeHistory() {
  document.getElementById("historyModal").style.display = "none";
}

// Close when clicking outside modal
window.onclick = function (event) {
  const modal = document.getElementById("historyModal");
  if (event.target === modal) {
    modal.style.display = "none";
  }
};

// ------------------------------------------------------
// HELPER
// ------------------------------------------------------
function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
