class User{
    constructor(API){
        this.API=API;
    }
    async getUser(){
        const response=await fetch(this.API);
        if(!response.ok){
            throw new Error("Failed to fetch users")
        }
        return await response.json();
    }
    async getUserById(id){
        const res=await fetch(`${this.API}/${id}`);
        if(!res.ok){
            throw new Error("User not found");
        }
        return await res.json();
    }
    async createUser(userData){
        const response=await fetch(this.API,{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(userData)
        });
        if(!response.ok){
            throw new Error("Failed to create user");
        }
        return await response.json();
    }
    async updateUser(id,userData){
        const response=await fetch(`${this.API}/${id}`,{
            method:"PATCH",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(userData)
        });
        if(!response.ok){
            throw new Error("Failed to update user");
        }
        return await response.json();
    }
    async deleteUser(id){
        await fetch(`${this.API}/${id}`,{
            method:"DELETE"
        });
        if(!response.ok){
            throw new Error("Failed to delete user");
        }
        return true;

    }
}