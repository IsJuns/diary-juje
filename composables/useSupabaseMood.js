export const useSupabaseMood = () => {
  const supabase = useSupabase()

  const saveMoodAnalysis = async (data) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('User not authenticated')
      }

      if (!data.text || !data.mood || data.confidence === undefined) {
        throw new Error('Data tidak lengkap - text, mood, dan confidence diperlukan')
      }

      const moodData = {
        user_id: user.id,
        text: data.text.trim(),
        mood: data.mood,
        confidence: Number(data.confidence),
        probabilities: data.probabilities || {},
        tokens: data.tokens || [],
        suggestions: data.suggestions || ''
      }

      const { data: result, error } = await supabase
        .from('mood_history')
        .insert([moodData])
        .select()
        .single()

      if (error) throw error

      return {
        success: true,
        id: result.id,
        message: 'Analisis mood berhasil disimpan'
      }
    } catch (error) {
      console.error('Error saving mood analysis:', error)
      return {
        success: false,
        error: error.message,
        message: 'Gagal menyimpan analisis mood'
      }
    }
  }

  const getMoodHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        return {
          data: [],
          count: 0
        }
      }

      const { data, error } = await supabase
        .from('mood_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error

      const history = data.map(item => ({
        id: item.id,
        text: item.text,
        mood: item.mood,
        confidence: item.confidence,
        probabilities: item.probabilities,
        tokens: item.tokens,
        suggestions: item.suggestions,
        timestamp: new Date(item.created_at)
      }))

      return {
        data: history,
        count: history.length,
        unsubscribe: () => {}
      }
    } catch (error) {
      console.error('Error getting mood history:', error)
      return {
        data: [],
        count: 0,
        error: error.message
      }
    }
  }

  const deleteMoodAnalysis = async (id) => {
    try {
      const { error } = await supabase
        .from('mood_history')
        .delete()
        .eq('id', id)

      if (error) throw error

      return {
        success: true,
        message: 'Entry berhasil dihapus'
      }
    } catch (error) {
      console.error('Error deleting mood analysis:', error)
      return {
        success: false,
        error: error.message,
        message: 'Gagal menghapus entry'
      }
    }
  }

  return {
    saveMoodAnalysis,
    getMoodHistory,
    deleteMoodAnalysis
  }
}
