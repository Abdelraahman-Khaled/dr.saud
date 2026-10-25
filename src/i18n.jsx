'use client';
import React,{createContext,useContext}from'react';
import{procedures as proceduresAr}from'./procedures.mjs';
import{procedures as proceduresEn}from'./procedures.en.mjs';
import{articles as articlesAr}from'./articles.mjs';
import{articles as articlesEn}from'./articles.en.mjs';
const defaultLocale='ar';
// Paths in the data files are written with the /ar prefix; swap it for the active locale.
export const localize=(path,lang)=>path.replace(/^\/ar(?=\/|$)/,'/'+lang);
const content={ar:{procedures:proceduresAr,articles:articlesAr},en:{procedures:proceduresEn,articles:articlesEn}};
const LangContext=createContext(null);
export function LangProvider({lang,children}){return <LangContext.Provider value={lang}>{children}</LangContext.Provider>}
export function useLang(){const lang=useContext(LangContext)||defaultLocale;const en=lang==='en';return{lang,en,dir:en?'ltr':'rtl',tr:(ar,english)=>en?english:ar,l:path=>localize(path,lang),...content[lang]}}
