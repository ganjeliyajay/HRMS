import { Router } from 'express'
import { addEmployees, deleteEmployee, getEmployee, getEmployeeDashboard, getEmployees, getMyProfile, updateEmployee, upload } from '../controllers/employeesControlles.js'
import { isAuth } from '../middleware/isAuth.js'

const employeesRoutes = Router()



//admin apis
employeesRoutes.post('/add', upload.single('profileImage'), addEmployees)
employeesRoutes.get('/', getEmployees)
employeesRoutes.get('/:id', getEmployee)
employeesRoutes.put('/:id', updateEmployee)
employeesRoutes.delete('/:id', deleteEmployee)


// Employee APIs
employeesRoutes.get('/dashboard/me', getEmployeeDashboard)

employeesRoutes.get('/profile/me', isAuth, getMyProfile)

// employeesRoutes.put('/profile/me', upload.single('profileImage'), updateMyProfile)

export default employeesRoutes