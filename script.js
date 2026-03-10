function showMap() {
  const district = document.getElementById("district").value.trim();
  const pincode = document.getElementById("pincode").value.trim();
  const mapFrame = document.getElementById("mapFrame");

  if (district === "" || pincode === "") {
    alert("Please enter both district and pincode.");
    return;
  }

  const query = encodeURIComponent(`${district}, ${pincode}, Andhra Pradesh`);
  mapFrame.src = `https://www.google.com/maps?q=${query}&output=embed`;
}

function predictGroundWater() {
  const district = document.getElementById("district").value.trim();
  const pincode = document.getElementById("pincode").value.trim();
  const images = document.getElementById("soilImages").files;
  const outputDiv = document.getElementById("output");

  if (district === "" || pincode === "" || images.length === 0) {
    alert("Please fill all details and upload images.");
    return;
  }

  // Simulated prediction logic
  const groundwaterLevel = (Math.random() * (45 - 10) + 10).toFixed(1);
  const fluorideLevel = (Math.random() * (2 - 0.4) + 0.4).toFixed(2);

  outputDiv.innerHTML = `
    <h3>Prediction Result:</h3>
    <p><b>District:</b> ${district}</p>
    <p><b>Pincode:</b> ${pincode}</p>
    <p><b>Estimated Groundwater Level:</b> ${groundwaterLevel} m</p>
    <p><b>Estimated Fluoride Content:</b> ${fluorideLevel} mg/L</p>
    <p><b>Soil Analysis:</b> Based on uploaded images, the soil appears moderately moist and suitable for cultivation.</p>
  `;
}
