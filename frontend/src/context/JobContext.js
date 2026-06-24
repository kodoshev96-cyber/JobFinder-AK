import {createContext, useReducer } from "react"; //act

export const JobContext = createContext();

export const jobsReducer = (state, action) => {
    switch (action.type) {
        case 'SET_JOBS':
            return {
                jobs: action.payload
            }
        case 'CREATE_JOB': 
        return {
            jobs: [action.payload, ...state.jobs]
        }
        case 'DELETE_JOB': 
        return {
            jobs: state.jobs.filter((job) => job._id !== action.payload._id)
        }
        default: 
        return state
    }
}

export const JobsContextProvider = ({ children }) => {

    const [state, dispatch] = useReducer(jobsReducer, {
        jobs: null
    })

    // dispatch({type: 'SET_JOBS', payload: [{}]})

  return (
    <JobContext.Provider value={{...state, dispatch}}>
        {children}
    </JobContext.Provider>
  ) 
};
