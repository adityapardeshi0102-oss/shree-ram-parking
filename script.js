
    const PIN = "1993";
    const rates = { "Bike": 20, "Car": 50, "Auto": 40, "Truck": 80 };
    let db = JSON.parse(localStorage.getItem('shree_ram_db')) || [];
    let stream = null;
    let capturedImg = null;

    function checkPin() {
        if(document.getElementById('pinInput').value === PIN) {
            document.getElementById('loginOverlay').style.display = 'none';
            document.getElementById('appContent').style.display = 'block';
            renderData();
        } else { alert("Wrong PIN"); }
    }

    async function startCamera() {
        document.getElementById('cameraContainer').style.display = 'block';
        document.getElementById('camBtn').style.display = 'none';
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        document.getElementById('video').srcObject = stream;
    }

    function takeSnapshot() {
        const video = document.getElementById('video');
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        capturedImg = canvas.toDataURL('image/jpeg', 0.6);
        
        document.getElementById('photoPreview').src = capturedImg;
        document.getElementById('photoPreview').style.display = 'block';
        
        stream.getTracks().forEach(t => t.stop());
        document.getElementById('cameraContainer').style.display = 'none';
        document.getElementById('camBtn').style.display = 'flex';
    }

    document.getElementById('entryForm').onsubmit = (e) => {
        e.preventDefault();
        const entry = {
            id: Date.now(),
            num: document.getElementById('vNumber').value.toUpperCase(),
            type: document.getElementById('vType').value,
            mobile: document.getElementById('vMobile').value,
            img: capturedImg,
            time: new Date().getTime(),
            status: 'IN',
            fee: 0
        };
        db.unshift(entry);
        localStorage.setItem('shree_ram_db', JSON.stringify(db));
        location.reload(); 
    };

    function renderData() {
        const list = document.getElementById('parkingList');
        const query = document.getElementById('search').value.toUpperCase();
        list.innerHTML = '';

        db.filter(x => x.num.includes(query)).forEach(item => {
            const time = new Date(item.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            const card = document.createElement('div');
            card.className = `parking-item ${item.status === 'OUT' ? 'status-out' : ''}`;
            
            card.innerHTML = `
                <img src="${item.img || 'https://via.placeholder.com/60'}" class="v-img">
                <div class="v-info">
                    <h4>${item.num}</h4>
                    <p>${item.type} • ${time} • ${item.status}</p>
                    ${item.status === 'OUT' ? `<p><b>Fee: ₹${item.fee}</b></p>` : ''}
                </div>
                <div class="v-actions">
                    ${item.status === 'IN' ? 
                        `<button class="btn btn-primary btn-sm" onclick="checkout(${item.id})">OUT</button>` : 
                        `<button class="btn btn-dark btn-sm" onclick="deleteRec(${item.id})"><i class="fas fa-trash"></i></button>`
                    }
                </div>
            `;
            list.appendChild(card);
        });
    }

    function checkout(id) {
        const item = db.find(x => x.id === id);
        const hours = Math.ceil((new Date().getTime() - item.time) / (1000 * 60 * 60));
        item.fee = hours * rates[item.type];
        item.status = 'OUT';
        localStorage.setItem('shree_ram_db', JSON.stringify(db));
        renderData();
        alert("Collect ₹" + item.fee);
    }

    function deleteRec(id) {
        if(confirm("Remove record?")) {
            db = db.filter(x => x.id !== id);
            localStorage.setItem('shree_ram_db', JSON.stringify(db));
            renderData();
        }
    }

