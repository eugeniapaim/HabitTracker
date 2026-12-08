import styled from 'styled-components'

export const Card = styled.article`
  background: #fff;
  border-radius: 17px;
  padding: 14px;
  min-width: 0;
  overflow: hidden;
`

export const CardHeading = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  h2 {
    font-size: 17px;
    font-weight: 700;
  }

  span {
    display: block;
    color: #7b817d;
    font-size: 8px;
    font-weight: 500;
    margin-top: 2px;
  }
`

export const RoundArrow = styled.button`
  border: 0;
  background: #f4f6f4;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  cursor: pointer;
  line-height: 20px;
`
