import React from "react";
import { SvgCss } from 'react-native-svg/css';

const Left = () => {
    const xml = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#007BFF" viewBox="0 0 24 24">
  <path d="M15.707 19.707a1 1 0 0 1-1.414 0l-7-7a1 1 0 0 1 0-1.414l7-7a1 1 0 1 1 1.414 1.414L9.414 12l6.293 6.293a1 1 0 0 1 0 1.414z"/>
</svg>


    `
     return <SvgCss xml={xml} />
 }
 

export default Left;