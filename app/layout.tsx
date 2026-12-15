import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/manrope'
import './globals.css'
export const metadata={icons:{icon:'/bolt.svg'},title:'POWER — Specialty Coffee',description:'Explore the coffee, the bar and POWER Club.'}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>
}
