"use client"
import {ChangeEvent, useState, SubmitEvent} from "react";


export default function LoginPage(){
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    function handleEmailChange(e: ChangeEvent<HTMLInputElement>, ) {
        setEmail(e.target.value);
    }
    function handlePasswordChange(e: ChangeEvent<HTMLInputElement>, ) {
        setPassword(e.target.value);
    }
    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        console.log(email);
        console.log(password);

        const res = await fetch("http://localhost:3000/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                email: email,
                password: password,
            })
        })
        console.log(res.status, await res.json());
    }

    return (
        <div>
            <div>Login Page</div>
        <form onSubmit = {handleSubmit}>
            <div>
            <input type = "email" value = {email} placeholder = "Enter email" onChange={handleEmailChange}></input>
        </div>
        <div>
            <input type = "password" value = {password} placeholder = "Enter password" onChange={handlePasswordChange}></input>
        </div>
            <div>
                <button type = 'submit'>Log in</button>
            </div>
        </form>
        </div>
    )
}