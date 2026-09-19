const api = {
    learner_enrollment: {
        enrollment: {
            list: '/api/learner/list'
        }
    },

    enrollment: {
        list: '/api/enrollment/list',
        info: '/api/enrollment/info',
        create: '/api/enrollment/create',
        update: '/api/enrollment/update',
        delete: (id) => `/api/enrollment/delete?Id=${id}`,
        options: '/api/enrollment/options',
    },

    course:{
        list:'/api/course/list'
    },
    course: {
        list: '/api/courses/list',
        create: '/api/courses/create',
        getById: (id) => `/api/courses/${id}`, // Dynamic endpoint
        update: '/api/courses/update',
        delete: '/api/courses/delete',
      },
};

export default api;
