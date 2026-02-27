import React, { useState , useEffect} from "react";
import { useDebounce } from "react-use";
import './App.css'
import Search from "./component/search";
import Spinner from "./component/spinner";
import MovieCard from "./component/moviecard";
import { getTrendingMovies, updateSearchCount } from "./appwrite";


const API_BASE_URL ='https://api.themoviedb.org/3'

const API_KEY = import.meta.env.VITE_TMBD_API_KEY;

const API_OPTIONS = {
  method:'GET',
  headers:{
    accept:'application/json',
    Authorization:`Bearer ${API_KEY}`
  }
}
 
const  App =()=>{
  const[searchTerm, setSearchTerm]= useState('')
  const[errorMessage, setErrorMessage]= useState('')
  const[movieList, setMovieList]=useState([]);
  const[isLoading, setIsLoading]=useState(false)
  const[debouncedSearchTerm, setDebouncedSearchTerm]= useState('')
  const [trendingMovie, setTrendingMovie] = useState([]);

  useDebounce(()=>setDebouncedSearchTerm(searchTerm), 1000, [searchTerm])
  

  const fetchMovies = async (query = '')=>{
    setIsLoading(true)
    setErrorMessage('')
    try{
       const endpoint = query?`${API_BASE_URL}/search/movie?query=${encodeURI(query)}`
       :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

       const response= await fetch(endpoint, API_OPTIONS)

       if(!response.ok){
        throw new Error('Failed to fetch movie')
       }

       const data = await response.json();
       
       if(data.Response == 'false'){
        setErrorMessage(data.Error || 'failed to get movies');
     
        setMovieList([]);
        return;
       }

       setMovieList(data.results || []) 

       if(query && data.results.length > 0){
        await updateSearchCount(query, data.results[0])
       }

      }catch(error){
      console.error(`Error fetching movies: ${error}`)
      setErrorMessage(`Error fetching movie. please try again later `)
    }finally{
      setIsLoading(false);
    }
  }

  const loadTrendingMovie = async ()=>{
    try{
      const movies = await getTrendingMovies();

      setTrendingMovie(movies)
    }catch(error){
      console.error(`Error fetching trending movie:${error}`)
    
    }
  }
  
  useEffect(()=>{
    fetchMovies(debouncedSearchTerm)
  }, [debouncedSearchTerm ]);

    useEffect(()=>{
    loadTrendingMovie();
  }, []);
  return(
    <main>
      <div className="pattern" />
       
      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="hero banner" />
          <h1>Find <span className="text-gradient">Movies</span> you'll Enjoy Without The Hassle </h1>

          <Search searchTerm={searchTerm}  setSearchTerm={setSearchTerm} />
        </header>

        {trendingMovie.length > 0 && (
          <section className="trending">
            <h2>Trending Movies</h2>

            <ul>
              {trendingMovie.map((movie, index)=>(
                <li key={movie.$id}>
                  <p>{index + 1}</p>
                  <img src={movie.poster_url} alt={movie.title} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="all-movies">
          <h2>All Movies </h2>

          {isLoading?(
            <Spinner />
          ):errorMessage?(
            <p className="text-red-500">{errorMessage}</p>
          ):(
            <ul>
              {movieList.map((movie)=>(
                <MovieCard key={movie.id} movie={movie}/>
              ))}
            </ul>
          )}

        </section>
      </div>
    </main>
  )
}

export default App