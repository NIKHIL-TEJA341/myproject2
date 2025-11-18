// shared script for booking.html and ticket.html
(function(){
  // utility PNR
  function genPNR(){
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let s = '';
    for(let i=0;i<6;i++) s += chars.charAt(Math.floor(Math.random()*chars.length));
    return s;
  }

  // If on booking.html -> handle form submit
  const ticketForm = document.getElementById('ticketForm');
  if(ticketForm){
    ticketForm.addEventListener('submit', function(e){
      e.preventDefault();
      const data = new FormData(ticketForm);
      const payload = {
        name: (data.get('name') || '').trim(),
        age: (data.get('age') || '').trim(),
        gender: (data.get('gender') || '').trim(),
        from: (data.get('from') || '').trim(),
        to: (data.get('to') || '').trim(),
        date: (data.get('date') || '').trim(),
        train: (data.get('train') || '').trim() || '—',
        class: (data.get('class') || '').trim() || '—',
        seat: (data.get('seat') || '').trim() || '—',
        mobile: (data.get('mobile') || '').trim() || '—',
        note: (data.get('note') || '').trim() || '—'
      };

      if(!payload.name || !payload.from || !payload.to || !payload.date){
        alert('Please fill Name, From, To and Date.');
        return;
      }

      // add PNR
      payload.pnr = genPNR();

      // save to sessionStorage and navigate to ticket page
      try {
        sessionStorage.setItem('ticketPayload', JSON.stringify(payload));
        // go to ticket page
        window.location.href = 'ticket.html';
      } catch(err){
        alert('Failed to save data in sessionStorage. Your browser may block it.');
      }
    });
  }

  // If on ticket.html -> read sessionStorage or demo query param and render
  const ticketElement = document.getElementById('ticket');
  if(ticketElement){
    // DOM targets
    const tName = document.getElementById('t-name');
    const tInfo = document.getElementById('t-info');
    const tFrom = document.getElementById('t-from');
    const tTo = document.getElementById('t-to');
    const tDate = document.getElementById('t-date');
    const tTrain = document.getElementById('t-train');
    const tClass = document.getElementById('t-class');
    const tSeat = document.getElementById('t-seat');
    const tPnr = document.getElementById('t-pnr');
    const tMobile = document.getElementById('t-mobile');
    const tNote = document.getElementById('t-note');

    // function to populate fields
    function populate(payload){
      tName.textContent = payload.name || 'Passenger';
      tInfo.textContent = `${payload.age || '?'} • ${payload.gender || '—'}`;
      tFrom.textContent = payload.from || '—';
      tTo.textContent = payload.to || '—';
      tDate.textContent = payload.date || '—';
      tTrain.textContent = payload.train || '—';
      tClass.textContent = payload.class || '—';
      tSeat.textContent = payload.seat || '—';
      tMobile.textContent = payload.mobile || '—';
      tNote.textContent = payload.note || '—';
      tPnr.textContent = payload.pnr || genPNR();
    }

    // check demo query param
    const urlParams = new URLSearchParams(window.location.search);
    if(urlParams.get('demo') === 'true'){
      const demo = {
        name: 'Aman Verma',
        age: '28',
        gender: 'Male',
        from: 'Hyderabad',
        to: 'Manali',
        date: new Date().toISOString().slice(0,10),
        train: '12645',
        class: '3A',
        seat: 'S3 / 45',
        mobile: '+91 9XXXXXXXXX',
        note: 'Demo ticket • No payment',
        pnr: genPNR()
      };
      populate(demo);
    } else {
      // try sessionStorage
      try {
        const raw = sessionStorage.getItem('ticketPayload');
        if(!raw){
          // nothing saved — redirect to booking page
          // but show a friendly alert first
          alert('No booking found. You will be redirected to the booking page.');
          window.location.href = 'booking.html';
        } else {
          const payload = JSON.parse(raw);
          populate(payload);
        }
      } catch(err){
        alert('Could not read saved booking. Redirecting to booking page.');
        window.location.href = 'booking.html';
      }
    }

    // print button
    const printBtn = document.getElementById('printBtn');
    if(printBtn){
      printBtn.addEventListener('click', () => window.print());
    }

    // download as PDF using html2pdf if library loaded
    const downloadBtn = document.getElementById('downloadBtn');
    if(downloadBtn){
      downloadBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const opt = {
          margin:       [0.2,0.2,0.2,0.2],
          filename:     (document.getElementById('t-pnr')?.textContent || 'ticket') + '.pdf',
          image:        { type: 'jpeg', quality: 0.98 },
          html2canvas:  { scale: 2 },
          jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
        };
        // hide action buttons while exporting (class already hidden in CSS print but html2pdf uses screen)
        const actions = document.querySelectorAll('.actions');
        actions.forEach(a => a.style.visibility = 'hidden');
        html2pdf().set(opt).from(ticketElement).save().finally(()=> {
          actions.forEach(a => a.style.visibility = '');
        });
      });
    }
  }
})();
