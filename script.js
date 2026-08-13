const baseURL = 'http://localhost:5000';

async function checkHealth() {
  const statusText = document.getElementById('api-status');
  try {
    const res = await fetch(`${baseURL}/health`);
    if (res.ok) {
      statusText.textContent = "System Online";
      statusText.classList.add('online');
    }
  } catch (error) {
    statusText.textContent = "System Offline";
    statusText.classList.remove('online');
  }
}

async function loadTasks() {
  const board = document.getElementById('board');
  try {
    const res = await fetch(`${baseURL}/todos`);
    const tasks = await res.json();
    
    let htmlContent = ''; 
    
    tasks.forEach(task => {
      const isDone = task.completed ? 'done' : '';
      const checked = task.completed ? 'checked' : '';
      
      htmlContent += `
        <div class="task-card ${isDone}">
          <div class="task-content"> 
            <input type="checkbox" ${checked} onchange="toggleTask(${task.id}, this.checked)">
            <span>${task.title}</span>
          </div>
          <button class="del-btn" onclick="deleteTask(${task.id})">Drop Task</button>
        </div>
      `;
    });
    
    board.innerHTML = htmlContent || '<p style="color: gray;">No tasks yet. Add one above!</p>';
  } catch (error) {
    board.innerHTML = '<p style="color: red;">Cannot reach the database yet. Is the backend running?</p>';
  }
}

async function addTask() {
  const input = document.getElementById('new-task');
  const title = input.value.trim();
  
  if (title === '') return;

  try {
    await fetch(`${baseURL}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title })
    });
    
    input.value = '';
    loadTasks();
  } catch (error) {
    console.error("Error adding task:", error);
  }
}

async function toggleTask(id, isCompleted) {
  try {
    await fetch(`${baseURL}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: isCompleted })
    });
    loadTasks();
  } catch (error) {
    console.error("Error updating task:", error);
  }
}

async function deleteTask(id) {
  try {
    const response = await fetch(`${baseURL}/todos/${id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      loadTasks(); 
    }
  } catch (error) {
    console.error("Error deleting task:", error);
  }
}

checkHealth();
loadTasks();