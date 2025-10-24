import { createSlice } from "@reduxjs/toolkit";

export const loginSlice = createSlice({
    name:"login",
    initialState:{
        value: false,
    },
    reducers:{
        change:(state)=>{
            state.value= !value
        }
    }
})

export const {change} = loginSlice.actions;
export default loginSlice.reducer;