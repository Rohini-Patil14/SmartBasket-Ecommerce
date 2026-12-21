import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Signup(){
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [form, setForm] = useState({username:"",email:"",phone: "",address: "", password:"", password2:""});
    const [msg, setMsg] = useState("");
    const nav = useNavigate();

    const handleChange = (e) =>{
        setForm({...form, [e.target.name]:e.target.value});
    }
    const handleSubmit = async (e)=>{
        e.preventDefault();
        setMsg("");
        try{
            const res = await fetch(`${BASEURL}/api/register/`,{
                method:"POST",
                headers:{
                    "Content-type":"application/json",
                },
                body:JSON.stringify(form),
            });
            const data = await res.json();
            if(res.ok){
                setMsg("Account created.Redirecting to login ...");
                setTimeout(()=>{
                    nav("/login");

                },1200);
                
            }else{
                setMsg(data.username || data.password || JSON.stringify(data));

            }
    }catch(err){
        console.error(err);
        setMsg("Signup failed.");
    }
};
    return(
        <div className="min-h-screen flex justify-center items-center py-6">
            <div className="max-w-md w-full bg-white p-6 rounded shadow">
                <h1 className="text-3xl font-bold text-center mb-4">SignUp</h1>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <input name="username" placeholder="UserName" value={form.username} 
                    onChange={handleChange} required className="w-full border rounded-lg p-2"/>
                    <input type="email" name="email" placeholder="Proper email" value={form.email} 
                    onChange={handleChange} required className="w-full border rounded-lg p-2"/>
                    <input type="phone" name="phone" placeholder="Proper phone" value={form.phone} 
                    onChange={handleChange} required className="w-full border rounded-lg p-2"/>


<textarea
    name="address"
    placeholder="Enter Address"
    value={form.address}
    onChange={handleChange}
    className="w-full border rounded-lg p-2"
/>
                    <input name="password" type="password" placeholder="Password" value={form.password} 
                    onChange={handleChange} required className="w-full border rounded-lg p-2"/>
                    <input name="password2" type="password" placeholder="Password2" value={form.password2} 
                    onChange={handleChange} required className="w-full border rounded-lg p-2"/>

                        <button className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition duration-300">
                            Create Account
                        </button>
                        </form>
                        {msg &&
                            <p className="text-center text-green-700 font-semibold mt-4">{msg}</p>}

            </div>
        </div>
    )
}
export default Signup;