import { NextRequest, NextResponse } from "next/server";
import { authService } from "./auth.service";
import { isSameOrigin, setSession } from "./session";

export const authController = {
    async register(req:NextRequest){
        if (!isSameOrigin(req)) return NextResponse.json({ success: false }, { status: 403 });

        try{
            const body = await req.json();
            const {email , password , name} = body;
            const user = await authService.registerUser({email , password, name});

            const response = NextResponse.json({ success: true, user }, { status: 201 });
            await setSession(response, user.id);
            return response;
        }
        catch(error : any){
            return NextResponse.json({success:false , message:error.message || "Registration failed"} , {status:400})
        }
    },

    async login(req:NextRequest){
        if (!isSameOrigin(req)) return NextResponse.json({ success: false }, { status: 403 });

        try{
            const body = await req.json();
            const {email , password} = body;
            const user = await authService.loginUser(email , password);

            const response = NextResponse.json({ success: true, user });
            await setSession(response, user.id);
            return response;
        }
        catch(error:any){
            return NextResponse.json({success:false,message : error.message || "Login failed"}, {status:401});
        }
    }
}
