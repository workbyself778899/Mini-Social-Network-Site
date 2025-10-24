import { configureStore } from '@reduxjs/toolkit'
import loginReducer from '../utils/loginSlice.js'
export default configureStore({
  reducer: {
    login: loginReducer
  },
})