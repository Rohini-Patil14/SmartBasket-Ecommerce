import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveToken } from "../utils/auth";

function Login(){
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [form, setForm] = useState({username:"", password:""});
    const [msg, setMsg] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) =>{
        setForm({...form, [e.target.name]:e.target.value});
    }
    const handleSubmit = async (e)=>{
        e.preventDefault();
        try{
            const response = await fetch(`${BASEURL}/api/token/`,{
                method:"POST",
                headers:{
                    "Content-type":"application/json",
                },
                body:JSON.stringify(form),
            });
            const data = await response.json();
            if(response.ok){
                saveToken(data);
                localStorage.setItem("username", form.username);
                localStorage.setItem("email", form.email);
                localStorage.setItem("username", form.username);
                console.log("Access token:", localStorage.getItem("access_token"));
                console.log("Refresh token:", localStorage.getItem("refresh_token"));
                setMsg("Login successful! Redirecting...");
                setTimeout(()=>{
                    navigate("/");

                },900);
                
            }else{
                setMsg(data.detail || "Login failed. Please try again.");

            }
    }catch(error){
        setMsg("An error occured.Please try again.");
    }
};
    return(
        <div className="min-h-screen flex justify-center items-center py-6">
            <div className="max-w-md w-full bg-white p-6 rounded shadow">
                <h1 className="text-3xl font-bold text-center mb-4">Login</h1>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <input name="username" placeholder="UserName" value={form.username} 
                    onChange={handleChange} required className="w-full border rounded"/>

                    <input name="password" type="password" onChange={handleChange} value={form.password} 
                     placeholder="Password" required className="w-full border rounded"/>

                        <button className="w-full bg-blue-500 text-white py-2 rounded">
                            Login
                        </button>
                        </form>
                        {msg &&
                            <p className="text-center text-green-700 font-semibold mt-4">{msg}</p>}
                        <div className="mt-4 text-sm">Don't have an account?{""}
                        <a href="/signup" className="text-blue-700 hover:underline">Sign Up</a></div>
            </div>
        </div>
    )
}
export default Login;