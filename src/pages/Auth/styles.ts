import styled from 'styled-components'

export const Page = styled.main`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #dfe3df;
`

export const Card = styled.section`
  width: min(420px, 100%);
  padding: 32px;
  border-radius: 24px;
  background: #f1f3f1;
  box-shadow: 0 18px 48px rgba(31, 30, 38, 0.12);

  @media (max-width: 720px) {
    padding: 24px 20px;
  }
`

export const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 800;

  span {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #111111;
    color: #ffffff;
  }
`

export const Heading = styled.div`
  margin: 28px 0 20px;

  h1 {
    font-size: 28px;
  }

  p {
    margin-top: 6px;
    color: #6f756f;
  }
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;

  label {
    color: #4d524d;
  }

  input {
    height: 48px;
    border: 1px solid #ddd8e8;
    border-radius: 10px;
    padding: 0 12px;
    background: #ffffff;
    font: inherit;
  }
`

export const Feedback = styled.p`
  border-radius: 10px;
  background: #fff5f3;
  color: #9e3527;
  padding: 10px 12px;
  font-size: 13px;
`

export const Submit = styled.button`
  height: 48px;
  border: 0;
  border-radius: 10px;
  background: #6c63ff;
  color: #ffffff;
  font: inherit;
  font-weight: 800;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`

export const Switch = styled.div`
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 20px;
  color: #6f756f;

  button {
    border: 0;
    background: transparent;
    color: #6c63ff;
    font: inherit;
    cursor: pointer;
  }
`
