
//console.log("Sewa Extension is active on this page!");
// 1. Configuration
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyA-8mpOmK585Ewp36UnFD1mgXrFK2GXpMA3Td31uZ4TFtV8iqWA7KAJ52XyDvvU3Wv/exec";

// 2. The "Send Data" Helper
async function sendToSheets(ticketData) {
    try {
        // We use mode: 'no-cors' to bypass the CORS preflight check
        await fetch(WEB_APP_URL, {
            method: "POST",
            mode: "no-cors", 
            headers: {
                "Content-Type": "text/plain", 
            },
            body: JSON.stringify(ticketData)
        });
       // console.log("Data sent to Sewa Ledger");
    } catch (error) {
        console.error("Failed to log ticket:", error);
    }
}

window.addEventListener('keydown', (e) => {
    // Check for P or p, and handle both Ctrl (Windows) and Meta (Mac)
    if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        console.log("Print command intercepted!"); // Debug log
        e.preventDefault(); 
        showSewaModal();
    }
}, true);

// ... (keep the sendToSheets function from previous step) ...

function showSewaModal() {
    if (document.getElementById('seva-modal')) return;

    // --- SCRAPING LOGIC ---
    // Update these selectors based on your specific Agent Portal HTML
    const pnr = document.querySelector('#pnr')?.innerText || "N/A";
    const fare = document.querySelector('#total')?.innerText.replace('₹ ','') || "0";
    const jDate = document.querySelector('#frmStationDate')?.innerText || "N/A";
    const mobile = document.querySelector('#passengermobile')?.innerText || "N/A";
    const pCount = document.querySelectorAll("tbody#passenger>tr").length-1 || "1";

    const modal = document.createElement('div');
    modal.id = 'seva-modal';
    modal.innerHTML = `
        <div class="seva-content">
            <h2 style="margin-top:0;">Ticket Confirmation</h2>
            <div style="text-align:left; background:#f9f9f9; padding:10px; border-radius:5px; margin-bottom:15px;">
                <p><strong>PNR:</strong> ${pnr}</p>
                <p><strong>Fare:</strong> ₹${fare}</p>
                <p><strong>Journey:</strong> ${jDate}</p>
                <p><strong>Mobile:</strong> ${mobile}</p>
                <p><strong>Passengers:</strong> ${pCount}</p>
            </div>
            
            <div style="margin-bottom:15px;">
                <label style="display:block; font-weight:bold; margin-bottom:5px;">Volunteer Name:</label>
                <input type="text" id="volName" placeholder="Enter Name" autofocus style="width:90%; padding:8px;" />
            </div>

            <button id="cancelSeva" style="background:#eee; border:1px solid #ccc; padding:8px 15px; border-radius:4px; cursor:pointer;">Cancel</button>
            <button id="submitSeva" style="background:#28a745; color:white; border:none; padding:8px 20px; border-radius:4px; font-weight:bold; cursor:pointer;">Confirm & Print</button>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('cancelSeva').onclick = () => modal.remove();

    document.getElementById('submitSeva').onclick = async function() {
        const name = document.getElementById('volName').value.toUpperCase().trim();
        if (!name) return alert("Volunteer name is required!");

        this.innerText = "Saving...";
        this.disabled = true;

        const ticketData = {
            timestamp: new Date().toLocaleString(),
            pnr: pnr,
            amount: fare,
            journeyDate: jDate,
            mobile: mobile,
            passengers: pCount,
            volunteer: name
        };

        await sendToSheets(ticketData);

        modal.remove();
        window.print();
    };
}