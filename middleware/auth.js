export default defineNuxtRouteMiddleware(async (to) => {
  const { getUser } = useAuth()
  const user = await getUser()

  if (!user && to.path !== '/login' && to.path !== '/register') {
    return navigateTo('/login')
  }

  if (user && (to.path === '/login' || to.path === '/register')) {
    return navigateTo('/')
  }
})
