import { Router } from 'express'
import { isAuth } from '../middleware/isAuth.js'
import { addDepartment, deleteDepartment, getDepartment, getDepartmentById, updateDepartment } from '../controllers/departmentController.js'

const departmentRoutes = Router()
departmentRoutes.post('/add', isAuth, addDepartment)
departmentRoutes.get('/', isAuth, getDepartment)
departmentRoutes.get('/:id', getDepartmentById)
departmentRoutes.put('/edit/:id', updateDepartment)
departmentRoutes.delete('/delete/:id', deleteDepartment)

export default departmentRoutes
