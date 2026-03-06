let students = [];
let studentsChart, countryChart, incomeChart;
let selectedStudentIndex = null;

// ================= LOGIN =================
function login(){
    const email = document.getElementById("email").value;
    const password = document.getElementById("pass").value;

    fetch("/login",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        credentials:"include",
        body:JSON.stringify({email, password})
    })
    .then(res=>res.json())
    .then(data=>{
        if(data.success){
            document.getElementById("loginBox").style.display="none";
            document.getElementById("app").style.display="block";
            loadStudents();
        }else{
            alert("Wrong email or password");
        }
    });
}

// ================= LOAD STUDENTS =================
async function loadStudents(){
    const res = await fetch("/api/students",{credentials:"include"});
    students = await res.json();
    renderList();
}

// ================= ADD STUDENT =================
async function addStudent(){

   const student={
    name:document.getElementById("name").value || "No Name",
    phone:document.getElementById("phone").value || "",
    country:document.getElementById("country").value || "",
    totalFees:Number(document.getElementById("fees").value || 0),
    stage:document.getElementById("status").value || "New Lead",
    followUpDate: document.getElementById("followUp").value || null,
    notes:document.getElementById("notes").value || ""
};

    const res = await fetch("/api/students",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        credentials:"include",
        body:JSON.stringify(student)
    });

    const data = await res.json();

    if(!res.ok){
        alert(data.error);
        return;
    }

    clearForm();
    await loadStudents();
}
// ================= DELETE =================
function deleteStudent(id){
    fetch("/api/students/"+id,{
        method:"DELETE",
        credentials:"include"
    }).then(()=>loadStudents());
}

// ================= OPEN PAYMENT MODAL =================
function addPayment(index){
    selectedStudentIndex = index;
    document.getElementById("paymentAmount").value = "";
    document.getElementById("paymentDate").value = "";
    document.getElementById("paymentModal").style.display = "flex";
}

// ================= CLOSE MODAL =================
function closePaymentModal(){
    document.getElementById("paymentModal").style.display = "none";
}

// ================= SAVE PAYMENT =================
function savePayment(){

    const amount = document.getElementById("paymentAmount").value;
    const date = document.getElementById("paymentDate").value;

    if(!amount || !date){
        alert("Please enter amount and date");
        return;
    }

    const student = students[selectedStudentIndex];
    student.payments = student.payments || [];

    student.payments.push({
        amount:Number(amount),
        date:new Date(date)
    });

    fetch("/api/students/"+student._id,{
        method:"PUT",
        headers:{"Content-Type":"application/json"},
        credentials:"include",
        body:JSON.stringify(student)
    }).then(()=>{
        closePaymentModal();
        loadStudents();
    });
}

// ================= RENDER =================
function renderList(){

    const ul=document.getElementById("list");
    const searchText=document.getElementById("search").value.toLowerCase();

    ul.innerHTML="";
    renderCards();

    students.forEach((s,i)=>{

        const totalPaid = (s.payments || []).reduce((sum,p)=>sum+Number(p.amount||0),0);
        const due = Math.max(0, Number(s.totalFees||0) - totalPaid);

        const text=(s.name+s.phone+s.country+s.status+s.notes).toLowerCase();

        if(text.includes(searchText)){

            const li=document.createElement("li");

            let paymentHistoryHTML = "";

            if(s.payments && s.payments.length > 0){
                paymentHistoryHTML = "<b>Payment History:</b><br>";
                
                s.payments.forEach(p=>{
                    paymentHistoryHTML += `
                    <div style="font-size:13px;color:#555;">
                        💰 ₹${p.amount} - 📅 ${new Date(p.date).toLocaleDateString()}
                    </div>
                    `;
                });
            }

            li.innerHTML = `
            <div>
                <b>${s.name}</b><br>
                📞 ${s.phone}<br>
                🌍 ${s.country}<br>
               📊 Stage:
<select onchange="changeStage('${s._id}', this.value)">
<option ${s.stage==="New Lead"?"selected":""}>New Lead</option>
<option ${s.stage==="Documents"?"selected":""}>Documents</option>
<option ${s.stage==="Applied"?"selected":""}>Applied</option>
<option ${s.stage==="Interview"?"selected":""}>Interview</option>
<option ${s.stage==="Approved"?"selected":""}>Approved</option>
<option ${s.stage==="Rejected"?"selected":""}>Rejected</option>
<option ${s.stage==="Visa Granted"?"selected":""}>Visa Granted</option>
</select><br>
                💰 Total: ₹${s.totalFees || 0}<br>
                💵 Paid: ₹${totalPaid}<br>
                💸 Due: ₹${due}<br>

                <button onclick="addPayment(${i})">Add Payment</button>
                <button onclick="deleteStudent('${s._id}')">Delete</button><br>

                ${paymentHistoryHTML}
            </div>
            `;

            ul.appendChild(li);
        }
    });

    drawCharts();
    drawCountryChart();
    drawIncomeChart();
}

// ================= CARDS =================
function renderCards(){

    const box=document.getElementById("cards");

    let total=students.length;
    let revenue=0;
    let totalDue=0;

    students.forEach(s=>{
        const totalPaid = (s.payments || []).reduce((sum,p)=>sum+Number(p.amount||0),0);
        const due = Math.max(0, Number(s.totalFees||0) - totalPaid);
        revenue+=totalPaid;
        totalDue+=due;
    });

    box.innerHTML=`
    <div class="card">Total<br><b>${total}</b></div>
    <div class="card">Revenue<br><b>₹${revenue}</b></div>
    <div class="card">Total Due<br><b>₹${totalDue}</b></div>
    `;
}

// ================= CHARTS =================
function drawCharts(){

    if(studentsChart) studentsChart.destroy();

    const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    let stu=new Array(12).fill(0);

    students.forEach(s=>{
        if(!s.createdAt) return;
        const m=new Date(s.createdAt).getMonth();
        stu[m]++;
    });

    studentsChart=new Chart(document.getElementById("studentsChart"),{
        type:"bar",
        data:{labels:months,datasets:[{label:"Students",data:stu}]},
        options:{responsive:true,maintainAspectRatio:false}
    });
}

function drawCountryChart(){

    if(countryChart) countryChart.destroy();

    const map={};

    students.forEach(s=>{
        if(!s.country) return;
        map[s.country]=(map[s.country]||0)+1;
    });

    countryChart=new Chart(document.getElementById("countryChart"),{
        type:"doughnut",
        data:{labels:Object.keys(map),datasets:[{data:Object.values(map)}]},
        options:{responsive:true,maintainAspectRatio:false}
    });
}

function drawIncomeChart(){

    if(incomeChart) incomeChart.destroy();

    const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    let income=new Array(12).fill(0);

    students.forEach(s=>{
        if(!s.createdAt) return;
        const m=new Date(s.createdAt).getMonth();
        const totalPaid = (s.payments || []).reduce((sum,p)=>sum+Number(p.amount||0),0);
        income[m]+=totalPaid;
    });

    incomeChart=new Chart(document.getElementById("incomeChart"),{
        type:"line",
        data:{labels:months,datasets:[{label:"Monthly Income",data:income}]},
        options:{responsive:true,maintainAspectRatio:false}
    });
}

// ================= CLEAR =================
function clearForm(){
    document.getElementById("name").value="";
    document.getElementById("phone").value="";
    document.getElementById("country").selectedIndex=0;
    document.getElementById("fees").value="";
    document.getElementById("notes").value="";
    document.getElementById("followUp").value="";
}
function changeStage(id,newStage){

    fetch("/api/students/"+id,{
        method:"PUT",
        headers:{"Content-Type":"application/json"},
        credentials:"include",
        body:JSON.stringify({stage:newStage})
    }).then(()=>loadStudents());

}