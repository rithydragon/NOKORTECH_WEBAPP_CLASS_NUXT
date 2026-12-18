
const baseURL =
    process.env.NODE_ENV === 'production'
      ? 'https://nokortechcms.api.riththydragon.site'
      : 'http://localhost:65532'
      
export default {
    apiUrl: baseURL,
    webUrl:'',
    apiPaths: {
      studentEnrollment: {
        list: 'api/student/list', // Path to get the list of students
        create: 'api/student/create', // Path to create a new student
        update: 'api/student/update', // Path to update an existing student
      },
      otherEndpoints: {
        login: 'api/auth/login', // Example other endpoint
      }
    }
  };
  