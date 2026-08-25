// const API = "http://localhost:3000/tasks";
const task=new Task(base_url+"tasks");
let currentEditId = null;

// PROFILE 

const loggedUser = JSON.parse(localStorage.getItem("loggedInUser"));

if (loggedUser) {
    document.getElementById("profileName").innerText = loggedUser.fullname;
    document.getElementById("profileEmail").innerText = loggedUser.email;
    document.getElementById("profileMobile").innerText = loggedUser.mobile;
    document.getElementById("profileCountry").innerText = loggedUser.country;
} else {
    window.location.href = "login.html";
}

// LOGOUT

document.getElementById("logoutBtn").addEventListener("click", async () => {
    const result = await sweetAlert2("question","Logout?","Are you sure you want to logout?",true,"#3085d6","#d33","Yes, Logout");
    if (result.isConfirmed) {
        localStorage.removeItem("loggedInUser");
        window.location.href = "login.html";
    }
});


//setting todya date as starting date
const today = new Date().toISOString().split("T")[0];

document.getElementById("completionTime").min = today;


const themeToggle = document.getElementById("themeToggle");

// load Saved theme
loadTheme(themeToggle);

// toggle theme
themeToggle.addEventListener("click", () => themeChange(themeToggle));

// ADD TASK

async function addTask() {
    const taskName = document.getElementById("taskName").value.trim().split(" ").map(word =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1).toLowerCase()
                )
                .join(" ");
    const taskDescription = document.getElementById("taskDiscription").value.trim();
    const taskPriority = document.getElementById("taskPriority").value;
    const completionTime = document.getElementById("completionTime").value;

    if (taskName === "" || taskDescription === "" || completionTime === "") {
        await sweetAlert("warning","Missing Fields","Please fill all fields before saving!");
        return;
    }

    const selectedDate = new Date(completionTime);
    const currentDate = new Date();

    if (selectedDate < currentDate) {
        await sweetAlert("warning","Invalid Due Date","Past date cannot be selected");
        return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric"
    });

    const loggedUser = JSON.parse(localStorage.getItem("loggedInUser"));

    const taskData = {
        name: taskName,
        description: taskDescription,
        priority: taskPriority,
        status: "Not Started",
        createdDate: formattedDate,
        completionTime: completionTime,
        deleted: false,
        userId: loggedUser.id
    };

    try {
        await task.createTask(taskData);
        await sweetAlert("success","Added!","Task Added Successfully");

        clearForm();
        
        // CLOSE MODAL 
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("myModal"));
        modal.hide();

        loadTasks();

    } catch (error) {
        console.log(error);
        await sweetAlert("error","Error","Unable to add task!");
    }
}


// LOAD TASKS

async function loadTasks(filter = "all", fromDate = "", toDate = "")  {
    try {
        const allTasks = await task.getTasks();

        const loggedUser = JSON.parse(localStorage.getItem("loggedInUser"));

        const tasks = allTasks.filter(task => task.userId === loggedUser.id);

        const allCount = tasks.filter(task => task.deleted !== true).length;
        const completedCount = tasks.filter(task => task.status === "Completed" && task.deleted !== true).length;
        const pendingCount = tasks.filter(task => task.status === "Started" && task.deleted !== true).length;
        const highCount = tasks.filter(task => task.priority === "High" && task.deleted !== true).length;

        const overdueCount=tasks.filter(task=>
        task.status!=="Completed" && task.deleted !== true && new Date(task.completionTime) < new Date()).length;

        const notStartedCount = tasks.filter(task => task.status === "Not Started" && task.deleted !== true).length;
        const deletedCount = tasks.filter(task => task.deleted === true).length;

        document.getElementById("allCount").innerText = allCount;
        document.getElementById("completedCount").innerText = completedCount;
        document.getElementById("pendingCount").innerText = pendingCount;
        document.getElementById("highCount").innerText = highCount;
        document.getElementById("overdueCount").innerText=overdueCount;
        document.getElementById("notStartedCount").innerText = notStartedCount;
        document.getElementById("deletedCount").innerText = deletedCount;

        const taskContainer = document.getElementById("tasks");
        taskContainer.innerHTML = "";

        const filteredTasks = tasks.filter(task => {

        if (filter === "deleted" && task.deleted !== true) return false;

        if (filter === "completed" && task.status !== "Completed") return false;

        if (filter === "pending" && task.status === "Completed") return false;
        if (filter === "pending" && task.status === "Not Started") return false;

        if (filter === "high" && task.priority !== "High") return false;

        if (filter === "overdue" && (task.status === "Completed" || new Date(task.completionTime) > new Date()))  return false;

        if (filter === "notStarted" && task.status !== "Not Started") return false;

        if (filter !== "deleted" && task.deleted === true)  return false;


        // DATE FILTER
        if (fromDate || toDate) {

            const taskDate = new Date(task.completionTime);

            if (fromDate) {
                const from = new Date(fromDate);
                if (taskDate < from) return false;
            }

            if (toDate) {
                const to = new Date(toDate);
                if (taskDate > to) return false;
            }
        }

        return true;
    });

        //EMPTY STATE 
        if (filteredTasks.length === 0) {
            taskContainer.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                    <p>No tasks found</p>
                </div>
            `;
            return;
        }
        filteredTasks.sort((a,b)=>{
            return new Date(b.createdDate)-new Date(a.createdDate)
        });

        filteredTasks.forEach(task => {

            const badgeClass = task.priority === "High" ? "bg-danger" : "bg-success";

            // Format completion time nicely 
            const dt = new Date(task.completionTime);
            displayTime = dt.toLocaleString("en-GB", {
                        day: "numeric", month: "long", year: "numeric",
                    });
            

            const card = document.createElement("div");
            card.className = "card shadow mb-4";

            card.innerHTML = `
                <div class="card-body">

                    <div class="d-flex justify-content-between align-items-center">
                        <h4 class="${task.status === 'Completed' ? 'text-decoration-line-through text-muted' : ''}">${task.name}</h4>
                        <div class="d-flex gap-2">
                            <span class="badge ${badgeClass}">${task.priority}</span>
                            <span class="badge ${task.status === 'Completed'? 'bg-success': task.status === 'Started'? 'bg-info text-dark' : 'bg-warning text-dark'}">
                                ${task.status}
                            </span>
                        </div>
                    </div>

                    <p class="mt-3 text-muted">${task.description}</p>

                    <div class="d-flex gap-4 text-muted small mb-3">
                        <span><i class="bi bi-calendar-plus me-1"></i><strong>Created:</strong> ${task.createdDate}</span>
                        <span><i class="bi bi-clock me-1"></i><strong>Due:</strong> ${displayTime}</span>
                    </div>

                    <div class="d-flex justify-content-end gap-3 flex-wrap mt-3">

                        ${task.deleted !== true ? `
                            <button class="btn ${task.status === "Completed" ? "btn-secondary" : "btn-primary"} btn-sm editBtn rounded-circle"
                                title="Edit Task" ${task.status === "Completed" ? "disabled" : ""} >
                                <i class="fa-regular fa-pen-to-square"></i>
                            </button>
                        ` : ""}

                        ${task.deleted !== true ? `

                        <button
                            class="btn btn-warning btn-sm deleteBtn rounded-circle"
                            title="Delete Task"
                        >
                            <i class="bi bi-trash"></i>
                        </button>

                        ${task.status === "Not Started" ? `

                            <button
                                class="btn btn-info btn-sm startBtn rounded-circle"
                                title="Start Task"
                            >
                                <i class="bi bi-play-circle"></i>
                            </button>

                        ` : ""}

                        ${task.status !== "Not Started" ? `
                            <button class="btn ${task.status === "Completed" ? "btn-secondary" : "btn-success"} btn-sm completeBtn rounded-circle" 
                             title="Complete Task"
                                ${task.status === "Completed"
                                    ? "disabled"
                                    : ""}
                            >
                                <i class="bi bi-check2-circle"></i>
                            </button>
                        ` : ""}

                    ` : ""}
                        ${task.deleted === true ? `
                            <button
                                class="btn btn-dark btn-sm restoreBtn rounded-circle"
                                title="Restore Task"
                            >
                                <i class="bi bi-arrow-counterclockwise"></i>
                            </button>
                        ` : ""}

                    </div>
                </div>
            `;

             
            if (task.deleted !== true) {

                card.querySelector(".editBtn").addEventListener("click", () => {
                    editTask(task.id);
                });

                card.querySelector(".deleteBtn").addEventListener("click", () => {
                    softDeleteTask(task.id);
                });

                const startBtn = card.querySelector(".startBtn");

                if (startBtn) {
                    startBtn.addEventListener("click", () => {
                        startTask(task.id);
                    });
                }

                const completeBtn = card.querySelector(".completeBtn");

                if (completeBtn) {
                    completeBtn.addEventListener("click", () => {
                        completeTask(task.id);
                    });
                }
            }

            if (task.deleted === true) {
                card.querySelector(".restoreBtn").addEventListener("click", () => {
                    restoreTask(task.id);
                });

            }

            taskContainer.appendChild(card);
        });

    } catch (error) {
        console.log(error);
        await sweetAlert("error","Error", "Unable to load tasks. Make sure the server is running.");
    }
}



// EDIT TASK

async function editTask(id) {
    try {
        const taskData = await task.getTaskById(id);

        document.getElementById("taskName").value = taskData.name;
        document.getElementById("taskDiscription").value = taskData.description;
        document.getElementById("taskPriority").value = taskData.priority;
        document.getElementById("completionTime").value = taskData.completionTime;

        currentEditId = id;

        document.getElementById("saveTask").innerText = "Update Task";
        document.getElementById("modalTitle").innerText = "Edit Task";

        // OPEN MODAL 
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("myModal"));
        modal.show();

    } catch (error) {
        console.log(error);
        await sweetAlert("error","Error","Unable to load task for editing!");
    }
}

//  UPDATE TASK 

async function updateTask() {
    const taskName = document.getElementById("taskName").value.trim();
    const taskDescription = document.getElementById("taskDiscription").value.trim();
    const completionTime = document.getElementById("completionTime").value;

    if (taskName === "" || taskDescription === "" || completionTime === "") {
        await sweetAlert("warning","Missing Fields","Please fill all fields before updating!");
        return;
    }
    const selectedDate = new Date(completionTime);
    const currentDate = new Date();

    if (selectedDate < currentDate) {
        await sweetAlert("warning","Invalid Due Date","Past date cannot be selected");
        return;
    }

    try {
        const oldTask = await task.getTaskById(currentEditId);

        const updatedTask = {
            ...oldTask,
            name: taskName,
            description: taskDescription,
            priority: document.getElementById("taskPriority").value,
            completionTime: completionTime
        };

        await task.updateTask(currentEditId,updatedTask);
        await sweetAlert("success","Updated!","Task Updated Successfully");

        currentEditId = null;
        document.getElementById("saveTask").innerText = "Save Task";
        document.getElementById("modalTitle").innerText = "Add New Task";
        clearForm();

        // CLOSE MODAL 
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("myModal"));
        modal.hide();

        loadTasks();

    } catch (error) {
        console.log(error);
        await sweetAlert("error","Error","Unable to update task!");
    }
}

//  COMPLETE TASK 

async function completeTask(id) {

    const result = await sweetAlert2("question","Mark as Completed?", "This task will be marked as completed.",true,"#6c757d","#28a745","Yes, Complete it!");

    if (!result.isConfirmed) return;

    try {
        const taskData = await task.getTaskById(id);

        taskData.status = "Completed";

        await task.updateTask(id,taskData);
        await sweetAlert("success","Completed!","Task Marked as Completed");
        loadTasks();

    } catch (error) {
        console.log(error);
        await sweetAlert("error","Error","Unable to complete task!");
    }
}

// SOFT DELETE

async function softDeleteTask(id) {
    const result =await sweetAlert2("warning","Delete Task?","Task will move to the Deleted section.",true,"#3085d6","#d33","Yes, Delete it");
    if (!result.isConfirmed) return;

    try {
        const taskData = await task.getTaskById(id);

        taskData.deleted = true;

        await task.updateTask(id,taskData);
        await sweetAlert("success","Deleted!","Task Moved to Trash");
        loadTasks();

    } catch (error) {
        console.log(error);
        await sweetAlert("error","Error","Unable to delete task!" );
    }
}

// RESTORE TASK 

async function restoreTask(id) {
    try {
        const taskData = await task.getTaskById(id);

        taskData.deleted = false;

        await task.updateTask(id,taskData);
        await sweetAlert2("success","Restored!","Task Restored Successfully" ,true, "#6c757d","#28a745","Restore it");
        loadTasks("deleted");

    } catch (error) {
        console.log(error);
        await sweetAlert("error","Error","Unable to restore task!");
    }
}

//start task
async function startTask(id) {

    try {
        const taskData = await task.getTaskById(id);

        taskData.status = "Started";

        await task.updateTask(id,taskData);
        await sweetAlert("success","Task Started","Task marked as Started");

        loadTasks();

    } catch (error) {

        console.log(error);
        await sweetAlert("error","Error","Unable to start task")

    }

}


// CLEAR FORM

function clearForm() {
    document.getElementById("taskName").value = "";
    document.getElementById("taskDiscription").value = "";
    document.getElementById("taskPriority").value = "Low";
    document.getElementById("completionTime").value = "";
}

//  RESET MODAL ON CLOSE

document.getElementById("myModal").addEventListener("hidden.bs.modal", () => {
    currentEditId = null;
    document.getElementById("saveTask").innerText = "Save Task";
    document.getElementById("modalTitle").innerText = "Add New Task";
    clearForm();
});

//  ACTIVE TAB 

function setActiveTab(activeId) {
    document.querySelectorAll(".nav-link").forEach(tab => {
        tab.classList.remove("active", "bg-primary", "text-white");
        tab.classList.add("text-black");
    });

    const activeTab = document.getElementById(activeId);
    activeTab.classList.add("active", "bg-primary", "text-white");
    activeTab.classList.remove("text-black");
}

//  TAB EVENTS 

document.getElementById("allTab").addEventListener("click", () => {
    setActiveTab("allTab");
    loadTasks("all");
});

document.getElementById("completedTab").addEventListener("click", () => {
    setActiveTab("completedTab");
    loadTasks("completed");
});

document.getElementById("pendingTab").addEventListener("click", () => {
    setActiveTab("pendingTab");
    loadTasks("pending");
});

document.getElementById("highTab").addEventListener("click", () => {
    setActiveTab("highTab");
    loadTasks("high");
});

document.getElementById("overdueTab").addEventListener("click",()=>{
    setActiveTab("overdueTab");
    loadTasks("overdue");
});

document.getElementById("notStartedTab").addEventListener("click", () => {
    setActiveTab("notStartedTab");
    loadTasks("notStarted");
});

document.getElementById("deletedTab").addEventListener("click", () => {
    setActiveTab("deletedTab");
    loadTasks("deleted");
});


// DATE FILTER BUTTON

document.getElementById("filterBtn").addEventListener("click", () => {

    const fromDate = document.getElementById("fromDate").value;
    const toDate = document.getElementById("toDate").value;

    loadTasks("all",fromDate, toDate);
});


// RESET FILTER

document.getElementById("resetFilterBtn").addEventListener("click", () => {

    document.getElementById("fromDate").value = "";
    document.getElementById("toDate").value = "";

    loadTasks();
});

//  SAVE BUTTON 

document.getElementById("saveTask").addEventListener("click", () => {
    if (currentEditId === null) {
        addTask();
    } else {
        updateTask();
    }
});

// INITIAL LOAD

loadTasks();


