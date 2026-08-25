class Task{
    constructor(API){
        this.API=API;
    }
    async getTasks(){
        const response=await fetch(this.API);
        if(!response.ok){
            throw new Error("Failed to fetch tasks")
        }
        return await response.json();
    }
    async getTaskById(id){
        const res=await fetch(`${this.API}/${id}`);
        if(!res.ok){
            throw new Error("Task not found");
        }
        return await res.json();
    }
    async createTask(taskData){
        const response=await fetch(this.API,{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(taskData)
        });
        if(!response.ok){
            throw new Error("Failed to create task");
        }
        return await response.json();
    }
    async updateTask(id,taskData){
        const response=await fetch(`${this.API}/${id}`,{
            method:"PATCH",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(taskData)
        });
        if(!response.ok){
            throw new Error("Failed to update task");
        }
        return await response.json();
    }
    async deleteTask(id){
        const response=await fetch(`${this.API}/${id}`,{
            method:"DELETE"
        });
        if(!response.ok){
            throw new Error("Failed to delete task");
        }
        return true;

    }
}